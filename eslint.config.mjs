import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  {
    ignores: [
      ".artifacts/**",
      "*.png",
      "*.yaml",
      "*.html",
    ],
  },
  ...nextVitals,
];

export default config;
