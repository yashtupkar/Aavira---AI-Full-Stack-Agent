let Octokit;

// Lazy load Octokit using dynamic import
async function getOctokit() {
  if (!Octokit) {
    const octokitModule = await import("@octokit/rest");
    Octokit = octokitModule.Octokit;
  }
  return Octokit;
}

class GitHubService {
  constructor(accessToken) {
    this.accessToken = accessToken;
    this._octokit = null;
  }

  async getOctokit() {
    if (!this._octokit) {
      const OctokitClass = await getOctokit();
      this._octokit = new OctokitClass({
        auth: this.accessToken,
      });
    }
    return this._octokit;
  }

  /**
   * Get authenticated user's information
   */
  async getUserInfo() {
    try {
      const octokit = await this.getOctokit();
      const { data } = await octokit.rest.users.getAuthenticated();
      return data;
    } catch (error) {
      console.error("Error fetching user info:", error);
      throw new Error("Failed to fetch GitHub user information");
    }
  }

  /**
   * Get list of user's repositories
   */
  async getUserRepositories() {
    try {
      const octokit = await this.getOctokit();
      const { data } = await octokit.rest.repos.listForAuthenticatedUser({
        sort: "updated",
        per_page: 100,
      });
      return data.map((repo) => ({
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        private: repo.private,
        url: repo.html_url,
        defaultBranch: repo.default_branch,
      }));
    } catch (error) {
      console.error("Error fetching repositories:", error);
      throw new Error("Failed to fetch repositories");
    }
  }

  /**
   * Create a new repository
   */
  async createRepository(repoName, description, isPrivate = false) {
    try {
      const octokit = await this.getOctokit();
      // Sanitize repository name
      const sanitizedName = repoName
        .replace(/[^a-z0-9-_.]/gi, "-")
        .toLowerCase()
        .replace(/^-+|-+$/g, "");

      const { data } = await octokit.rest.repos.createForAuthenticatedUser({
        name: sanitizedName,
        description: description || "",
        private: isPrivate,
        auto_init: false,
      });

      return {
        id: data.id,
        name: data.name,
        fullName: data.full_name,
        url: data.html_url,
        defaultBranch: data.default_branch,
      };
    } catch (error) {
      console.error("Error creating repository:", error);
      if (error.status === 422) {
        throw new Error(
          "Repository name already exists or contains invalid characters"
        );
      }
      throw new Error("Failed to create repository");
    }
  }

  /**
   * Get repository tree (files and folders)
   */
  async getRepositoryTree(owner, repo, branch = "main") {
    try {
      const octokit = await this.getOctokit();
      const { data: ref } = await octokit.rest.git.getRef({
        owner,
        repo,
        ref: `heads/${branch}`,
      });

      const { data: tree } = await octokit.rest.git.getTree({
        owner,
        repo,
        tree_sha: ref.object.sha,
        recursive: true,
      });

      return tree;
    } catch (error) {
      console.error("Error getting repository tree:", error);
      throw new Error("Failed to get repository tree");
    }
  }

  /**
   * Check if repository is empty
   */
  async isRepositoryEmpty(owner, repo) {
    try {
      const octokit = await this.getOctokit();
      const { data: repoInfo } = await octokit.rest.repos.get({ owner, repo });
      
      // Try to get the default branch ref
      try {
        await octokit.rest.git.getRef({
          owner,
          repo,
          ref: `heads/${repoInfo.default_branch}`,
        });
        return false; // Has commits
      } catch (error) {
        return true; // Empty repo
      }
    } catch (error) {
      return true; // Assume empty on error
    }
  }

  /**
   * Create or update files in repository using Contents API (for empty repos)
   * Note: Contents API creates one commit per file, but it works for empty repos
   */
  async pushFilesUsingContentsAPI(owner, repo, branch, files, commitMessage) {
    const octokit = await this.getOctokit();
    let lastCommitSha = null;
    
    // Process files sequentially to ensure proper ordering
    // and use the commit SHA from previous file as the base
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        // Try to get existing file to get its SHA (for updates)
        let fileSha = null;
        try {
          const { data } = await octokit.rest.repos.getContent({
            owner,
            repo,
            path: file.path,
            ref: branch,
          });
          if (data && !Array.isArray(data)) {
            fileSha = data.sha;
          }
        } catch (error) {
          // File doesn't exist, will create new
        }

        // Use a descriptive message for first file, then generic for others
        const message = i === 0 
          ? commitMessage || "Initial commit from Devplex"
          : `Add ${file.path}`;

        // Create or update file
        const { data } = await octokit.rest.repos.createOrUpdateFileContents({
          owner,
          repo,
          path: file.path,
          message: message,
          content: Buffer.from(file.content).toString("base64"),
          branch: branch,
          ...(fileSha && { sha: fileSha }), // Include SHA if updating
        });

        lastCommitSha = data.commit.sha;
      } catch (error) {
        console.error(`Error creating file ${file.path}:`, error.message);
        throw error;
      }
    }

    // Return the last commit SHA
    return {
      commitSha: lastCommitSha,
      url: `https://github.com/${owner}/${repo}/tree/${branch}`,
    };
  }

  /**
   * Create or update files in repository
   * files: Array of { path, content, encoding }
   */
  async pushFiles(owner, repo, branch, files, commitMessage) {
    try {
      const octokit = await this.getOctokit();
      
      // Check if repository is empty
      const isEmpty = await this.isRepositoryEmpty(owner, repo);
      
      // Use Contents API for empty repositories
      if (isEmpty) {
        return await this.pushFilesUsingContentsAPI(
          owner,
          repo,
          branch,
          files,
          commitMessage || "Initial commit from Devplex"
        );
      }

      // Use Git API for repositories with existing commits
      // Get repository info to check default branch
      const { data: repoInfo } = await octokit.rest.repos.get({
        owner,
        repo,
      });

      // Get current branch reference or create if it doesn't exist
      let ref;
      let baseTreeSha = null;
      let parentCommitSha = null;

      try {
        const { data } = await octokit.rest.git.getRef({
          owner,
          repo,
          ref: `heads/${branch}`,
        });
        ref = data;
        parentCommitSha = ref.object.sha;
        
        // Get the commit to get tree SHA
        const { data: commitData } = await octokit.rest.git.getCommit({
          owner,
          repo,
          commit_sha: ref.object.sha,
        });
        baseTreeSha = commitData.tree.sha;
      } catch (error) {
        // Branch doesn't exist, try to get default branch
        try {
          const { data: defaultBranchRef } = await octokit.rest.git.getRef({
            owner,
            repo,
            ref: `heads/${repoInfo.default_branch}`,
          });
          
          // Create new branch from default branch
          await octokit.rest.git.createRef({
            owner,
            repo,
            ref: `refs/heads/${branch}`,
            sha: defaultBranchRef.object.sha,
          });

          const { data } = await octokit.rest.git.getRef({
            owner,
            repo,
            ref: `heads/${branch}`,
          });
          ref = data;
          parentCommitSha = ref.object.sha;
          
          // Get the commit to get tree SHA
          const { data: commitData } = await octokit.rest.git.getCommit({
            owner,
            repo,
            commit_sha: ref.object.sha,
          });
          baseTreeSha = commitData.tree.sha;
        } catch (defaultBranchError) {
          // Fallback to Contents API if Git API fails
          return await this.pushFilesUsingContentsAPI(
            owner,
            repo,
            branch,
            files,
            commitMessage || "Initial commit from Devplex"
          );
        }
      }

      // Create blobs for all files
      const blobs = await Promise.all(
        files.map(async (file) => {
          const { data: blob } = await octokit.rest.git.createBlob({
            owner,
            repo,
            content: file.content,
            encoding: file.encoding || "utf-8",
          });
          return {
            sha: blob.sha,
            path: file.path,
            mode: "100644",
            type: "blob",
          };
        })
      );

      // Create tree with new files
      const treeParams = {
        owner,
        repo,
        tree: blobs,
      };
      if (baseTreeSha) {
        treeParams.base_tree = baseTreeSha;
      }

      const { data: newTree } = await octokit.rest.git.createTree(treeParams);

      // Create commit
      const commitParams = {
        owner,
        repo,
        message: commitMessage || "Commit from Devplex",
        tree: newTree.sha,
      };
      if (parentCommitSha) {
        commitParams.parents = [parentCommitSha];
      }

      const { data: commit } = await octokit.rest.git.createCommit(commitParams);

      // Update or create branch reference
      if (ref) {
        await octokit.rest.git.updateRef({
          owner,
          repo,
          ref: `heads/${branch}`,
          sha: commit.sha,
        });
      } else {
        // Create new branch reference
        await octokit.rest.git.createRef({
          owner,
          repo,
          ref: `refs/heads/${branch}`,
          sha: commit.sha,
        });
      }

      return {
        commitSha: commit.sha,
        treeSha: newTree.sha,
        url: `https://github.com/${owner}/${repo}/tree/${branch}`,
      };
    } catch (error) {
      console.error("Error pushing files:", error);
      
      // If Git API fails, try Contents API as fallback
      if (error.status === 409 && error.message.includes("empty")) {
        try {
          return await this.pushFilesUsingContentsAPI(
            owner,
            repo,
            branch,
            files,
            commitMessage || "Initial commit from Devplex"
          );
        } catch (contentsError) {
          throw new Error(`Failed to push files: ${contentsError.message}`);
        }
      }
      
      throw new Error(`Failed to push files: ${error.message}`);
    }
  }

  /**
   * Export project files to GitHub repository
   */
  async exportProject(files, repoOptions) {
    try {
      const {
        repoName,
        repoDescription,
        isPrivate,
        existingRepo,
        branch = "main",
        commitMessage,
      } = repoOptions;

      let repo;
      let owner;

      if (existingRepo) {
        // Use existing repository
        const repoParts = existingRepo.split("/");
        owner = repoParts[0];
        const repoName = repoParts[1];
        repo = await this.octokit.rest.repos.get({
          owner,
          repo: repoName,
        });
        repo = {
          name: repo.data.name,
          fullName: repo.data.full_name,
          url: repo.data.html_url,
        };
      } else {
        // Create new repository
        repo = await this.createRepository(repoName, repoDescription, isPrivate);
        const repoParts = repo.fullName.split("/");
        owner = repoParts[0];
      }

      // Prepare files for upload
      const filesToUpload = files.map((file) => ({
        path: file.filename,
        content: file.code,
        encoding: "utf-8",
      }));

      // Push files to repository
      const result = await this.pushFiles(
        owner,
        repo.name,
        branch,
        filesToUpload,
        commitMessage || `Export project from Devplex - ${new Date().toISOString()}`
      );

      return {
        success: true,
        repository: {
          name: repo.name,
          fullName: repo.fullName,
          url: repo.url,
          branch,
        },
        commit: {
          sha: result.commitSha,
          url: result.url,
        },
      };
    } catch (error) {
      console.error("Error exporting project:", error);
      throw error;
    }
  }
}

module.exports = GitHubService;

