import type { NextConfig } from "next";
import withNextIntl from "next-intl/plugin";

const withIntl = withNextIntl("./i18n/request.ts");

const nextConfig: NextConfig = {
  /* config options here */
};

export default withIntl(nextConfig);
