/** Static export so the site can be hosted anywhere (and previewed as a Claude artifact). */
const artifact = process.env.ARTIFACT === "1";
export default {
  output: "export",
  images: { unoptimized: true },
  // Relative asset prefix only for the single-page artifact build.
  assetPrefix: artifact ? "./" : undefined,
  reactStrictMode: true,
};
