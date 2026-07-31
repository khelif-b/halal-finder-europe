// babel.config.js
module.exports = {
  presets: [
    "babel-preset-expo",
  ],
  plugins: [
    "react-native-reanimated/plugin",
    [
      "module-resolver",
      {
        alias: {
          "@utils": "./scripts/utils",
          "@models": "./scripts/types",
          "@/components": "./app/components",
          "@/hooks": "./hooks",
          "@/constants": "./app/constants",
          "@/firebaseConfig": "./firebaseConfig.js",
          "@scripts": "./scripts",
          "@": "./",
        },
        root: ["./scripts"],
        extensions: [".ts", ".tsx", ".js", ".jsx"],
      },
    ],
  ],
};