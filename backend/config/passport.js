const passport = require("passport");
const GitHubStrategy = require("passport-github2").Strategy;
const User = require("../models/User");

require("dotenv").config();

passport.serializeUser((user, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: process.env.GITHUB_CALLBACK_URL || "/auth/github/callback",
      scope: ["user:email", "repo"],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails && profile.emails[0]?.value;
        const githubId = profile.id.toString();
        const username = profile.username;
        const displayName = profile.displayName || profile.username;
        const avatar = profile.photos && profile.photos[0]?.value;

        // Try to find user by GitHub ID first
        let user = await User.findOne({ githubId });

        if (user) {
          // Update GitHub info
          user.githubAccessToken = accessToken;
          user.githubUsername = username;
          if (!user.avatar && avatar) user.avatar = avatar;
          if (!user.name && displayName) user.name = displayName;
          await user.save();
          return done(null, user);
        }

        // If no GitHub user, try to find by email and link account
        if (email) {
          user = await User.findOne({ email });
          if (user) {
            user.githubId = githubId;
            user.githubAccessToken = accessToken;
            user.githubUsername = username;
            if (!user.avatar && avatar) user.avatar = avatar;
            if (!user.name && displayName) user.name = displayName;
            await user.save();
            return done(null, user);
          }
        }

        // Create new user
        user = new User({
          githubId,
          githubAccessToken: accessToken,
          githubUsername: username,
          email: email || `${username}@github.local`,
          name: displayName,
          avatar: avatar,
          isAccountVerified: true,
        });

        await user.save();
        return done(null, user);
      } catch (error) {
        console.error("GitHub OAuth error:", error);
        return done(error, null);
      }
    }
  )
);

module.exports = passport;

