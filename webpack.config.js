const path = require('path');
const { CleanWebpackPlugin } = require('clean-webpack-plugin');

const SRC_DIR = path.resolve(__dirname, 'src');
const DIST_DIR = path.resolve(__dirname, 'dist');
const env = process.env.NODE_ENV;
console.log(SRC_DIR);
console.log(DIST_DIR);
module.exports = {
    mode: env == null ? 'development' : env,
    entry: path.resolve(SRC_DIR, 'index.ts'),
    output: {
        filename: 'tuvijs.js',
        library: "tuvi",
        libraryTarget: "umd",
        // Mặc định webpack 4 ghi thẳng "window" nên không nạp được trong Node
        globalObject: "typeof self !== 'undefined' ? self : this",
        path: DIST_DIR
    },
    externals: {
        moment: 'moment'
    },
    devtool: 'source-map',
    resolve: {
        extensions: [ '.tsx', '.ts', '.js' ],
    },
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                use: 'ts-loader',
                exclude: /node_modules/,
            },
        ],
    },
    plugins: [
        new CleanWebpackPlugin(),
    ],
};