// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   redirects: async () => {
//     return [
//       {
//         source: "/auth",
//         destination: "/auth/login",
//         permanent: true,
//       },
//     ];
//   },
//   env: {
//     FIREBASE_API_KEY: process.env.FIREBASE_API_KEY,
//     FIREBASE_AUTH_DOMAIN: process.env.FIREBASE_AUTH_DOMAIN,
//     FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
//     FIREBASE_STORAGE_BUCKET: process.env.FIREBASE_STORAGE_BUCKET,
//     FIREBASE_MESSAGING_SENDER_ID: process.env.FIREBASE_MESSAGING_SENDER_ID,
//     FIREBASE_APP_ID: process.env.FIREBASE_APP_ID,
//     FIREBASE_MEASUREMENT_ID: process.env.FIREBASE_MEASUREMENT_ID,
//   },
// };

// export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  redirects: async () => {
    return [
      {
        source: "/auth",
        destination: "/auth/login",
        permanent: true,
      },
    ];
  },
  env: {
    FIREBASE_API_KEY: process.env.FIREBASE_API_KEY,
    FIREBASE_AUTH_DOMAIN: process.env.FIREBASE_AUTH_DOMAIN,
    FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
    FIREBASE_STORAGE_BUCKET: process.env.FIREBASE_STORAGE_BUCKET,
    FIREBASE_MESSAGING_SENDER_ID: process.env.FIREBASE_MESSAGING_SENDER_ID,
    FIREBASE_APP_ID: process.env.FIREBASE_APP_ID,
    FIREBASE_MEASUREMENT_ID: process.env.FIREBASE_MEASUREMENT_ID,
  },
  webpack: (config, { isServer }) => {
    // Fix for Firebase Messaging in Next.js
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
};

export default nextConfig;