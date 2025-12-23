export const getLanguageFromFilename = (filename) => {
  const ext = filename.split(".").pop()?.toLowerCase();
  const langMap = {
    js: "javascript",
    jsx: "jsx",
    ts: "typescript",
    tsx: "tsx",
    py: "python",
    java: "java",
    cpp: "cpp",
    c: "c",
    css: "css",
    html: "html",
    json: "json",
    xml: "xml",
    md: "markdown",
    sh: "bash",
    sql: "sql",
    php: "php",
    rb: "ruby",
    go: "go",
    rs: "rust",
    vue: "vue",
    svelte: "svelte",
  };
  return langMap[ext] || "javascript";
};
