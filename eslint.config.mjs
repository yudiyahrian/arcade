import vitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  ...vitals,
  ...typescript,
  // With ESLint 10, the rules for React can't find out the version by themselves
  { settings: { react: { version: "19.2" } } },
];

export default config;
