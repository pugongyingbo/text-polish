/** @type {import('next').NextConfig} */
const nextConfig = {
  // 用 NEXT_DIST_DIR 可以起一个完全隔离的构建目录。
  // 用途：本地已有 dev server 在跑时做验证构建，避免两边抢同一个 .next
  // 导致 dev server 返回 405 / 空响应。
  distDir: process.env.NEXT_DIST_DIR || '.next',
};

export default nextConfig;
