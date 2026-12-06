import { readdir } from "fs/promises";

import copyWebpackPlugin from "copy-webpack-plugin";
import eslintPlugin from "eslint-webpack-plugin";
import htmlWebpackPlugin from "html-webpack-plugin";
import path from "path";
import type webpack from "webpack";
import type { Configuration as WebpackDevServerConfiguration } from "webpack-dev-server";

export default (env: any): webpack.Configuration & { devServer?: WebpackDevServerConfiguration } => ({
    entry: "./src/index.ts",
    output: {
        path: path.join(__dirname, "/dist"),
        filename: "[name].bundle.js",
        clean: true
    },
    optimization: {
        minimize: env.production
    },
    cache: false,
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                loader: "ts-loader"
            },
            {
                test: /\.html$/,
                loader: "html-loader"
            },
            {
                test: /\.m?js$/,
                include: /node_modules[\\/]babylon-mmd[\\/]/,
                resolve: {
                    fullySpecified: false
                    }
            }
        ]
    },
    resolve: {
        alias: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            "@": path.resolve(__dirname, "src")
        },
        modules: ["src", "node_modules"],
        extensions: [".js", ".jsx", ".ts", ".tsx"],
        fallback: {
            "fs": false,
            "path": false
        }
    },
    plugins: [
        new htmlWebpackPlugin({
            template: "./src/index.html"
        }),
        new eslintPlugin({
            extensions: ["ts", "tsx"],
            fix: true,
            cache: true
        }),
        new copyWebpackPlugin({
            patterns: [
                { from: "res", to: "res" }
            ]
        })
    ],
    devServer: {
        setupMiddlewares: (middlewares, devServer) => {
            if (!devServer) {
                throw new Error("webpack-dev-server is not available while setting up the model library API.");
            }

            devServer.app.get("/api/models", async (_request, response): Promise<void> => {
                try {
                    const resourceRoot = path.resolve(__dirname, "res");
                    const supportedExtensions = new Set([".bpmx", ".pmx", ".pmd"]);
                    const thumbnailNames = new Set([
                        "thumbnail.png",
                        "thumbnail.jpg",
                        "thumbnail.jpeg",
                        "thumbnail.webp"
                    ]);
                    const models: {
                        id: string;
                        name: string;
                        folder: string;
                        file: string;
                        format: string;
                        thumbnail: string | null;
                    }[] = [];

                    const scanDirectory = async (directory: string): Promise<void> => {
                        const entries = await readdir(directory, { withFileTypes: true });
                        entries.sort((a, b) => a.name.localeCompare(b.name));

                        const thumbnail = entries.find((entry) =>
                            entry.isFile() && thumbnailNames.has(entry.name.toLowerCase())
                        );
                        const relativeDirectory = path.relative(resourceRoot, directory)
                            .split(path.sep).join("/");

                        for (const entry of entries) {
                            const absolutePath = path.join(directory, entry.name);
                            if (entry.isDirectory()) {
                                await scanDirectory(absolutePath);
                                continue;
                            }
                            if (!entry.isFile()) continue;

                            const extension = path.extname(entry.name).toLowerCase();
                            if (!supportedExtensions.has(extension)) continue;

                            const relativeFile = path.relative(resourceRoot, absolutePath)
                                .split(path.sep).join("/");
                            models.push({
                                id: relativeFile,
                                name: path.basename(entry.name, extension),
                                folder: relativeDirectory,
                                file: relativeFile,
                                format: extension.slice(1).toUpperCase(),
                                thumbnail: thumbnail
                                    ? [relativeDirectory, thumbnail.name].filter(Boolean).join("/")
                                    : null
                            });
                        }
                    };

                    await scanDirectory(resourceRoot);
                    models.sort((a, b) =>
                        a.folder.localeCompare(b.folder) || a.name.localeCompare(b.name)
                    );

                    response
                        .status(200)
                        .set("Cache-Control", "no-store")
                        .json({
                            version: 1,
                            count: models.length,
                            models
                        });
                } catch (error: unknown) {
                    console.error("[ModelLibrary] Directory scan failed.", error);
                    response.status(500).json({
                        error: "Could not scan the res directory."
                    });
                }
            });

            devServer.app.get("/api/media", async (_request, response): Promise<void> => {
                try {
                    const resourceRoot = path.resolve(__dirname, "res");
                    const motionExtensions = new Set([".bvmd", ".vmd"]);
                    const audioExtensions = new Set([".wav", ".mp3", ".ogg", ".m4a", ".aac", ".flac"]);
                    const folderMap = new Map<string, {
                        folder: string;
                        motions: { id: string; name: string; file: string; format: string }[];
                        audio: { id: string; name: string; file: string; format: string }[];
                    }>();

                    const scanDirectory = async (directory: string): Promise<void> => {
                        const entries = await readdir(directory, { withFileTypes: true });
                        entries.sort((a, b) => a.name.localeCompare(b.name));
                        const relativeDirectory = path.relative(resourceRoot, directory)
                            .split(path.sep).join("/");
                        for (const entry of entries) {
                            const absolutePath = path.join(directory, entry.name);
                            if (entry.isDirectory()) {
                                await scanDirectory(absolutePath);
                                continue;
                            }
                            if (!entry.isFile()) continue;

                            const extension = path.extname(entry.name).toLowerCase();
                            const isMotion = motionExtensions.has(extension);
                            const isAudio = audioExtensions.has(extension);
                            if (!isMotion && !isAudio) continue;

                            let folderEntry = folderMap.get(relativeDirectory);
                            if (!folderEntry) {
                                folderEntry = { folder: relativeDirectory, motions: [], audio: [] };
                                folderMap.set(relativeDirectory, folderEntry);
                            }

                            const relativeFile = path.relative(resourceRoot, absolutePath)
                                .split(path.sep).join("/");
                            const mediaEntry = {
                                id: relativeFile,
                                name: path.basename(entry.name, extension),
                                file: relativeFile,
                                format: extension.slice(1).toUpperCase()
                            };
                            if (isMotion) folderEntry.motions.push(mediaEntry);
                            if (isAudio) folderEntry.audio.push(mediaEntry);
                        }
                    };

                    await scanDirectory(resourceRoot);
                    const folders = [...folderMap.values()]
                        .sort((a, b) => a.folder.localeCompare(b.folder));
                    response
                        .status(200)
                        .set("Cache-Control", "no-store")
                        .json({ version: 1, folders });
                } catch (error: unknown) {
                    console.error("[MediaLibrary] Directory scan failed.", error);
                    response.status(500).json({
                        error: "Could not scan motion and audio files under res."
                    });
                }
            });

            return middlewares;
        },
        host: "0.0.0.0",
        port: 20310,
        allowedHosts: "all",
        client: {
            logging: "none"
        },
        hot: true,
        watchFiles: ["src/**/*"],
        server: "https",
        headers: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            "Cross-Origin-Opener-Policy": "same-origin",
            // eslint-disable-next-line @typescript-eslint/naming-convention
            "Cross-Origin-Embedder-Policy": "require-corp"
        }
    },
    mode: env.production ? "production" : "development"
});
