/**
 * Webpack Configuration for Sample Todo Extension UI
 *
 * This configuration builds the extension's React components into a
 * standalone UMD bundle that can be loaded dynamically by the Core.
 *
 * The bundle:
 * - Externalizes React/ReactDOM (provided by Core)
 * - Registers with the global plugin API
 * - Supports hot-reload during development
 *
 * Usage:
 *   npm run build       # Production build
 *   npm run build:dev   # Development build with source maps
 *   npm run dev         # Development server with hot reload
 */

const path = require('path');
const TerserPlugin = require('terser-webpack-plugin');

// Extension configuration
const EXTENSION_ID = 'com.8020flex.sample-todo';
const EXTENSION_VAR = EXTENSION_ID.replace(/[.-]/g, '_');

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  return {
    mode: isProduction ? 'production' : 'development',
    devtool: isProduction ? 'source-map' : 'eval-source-map',

    // Entry point - this file registers the extension
    entry: {
      index: './src/index.tsx',
    },

    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: '[name].js',

      // UMD format allows loading via script tag or require()
      library: {
        name: `__8020flex_plugin_${EXTENSION_VAR}`,
        type: 'umd',
        umdNamedDefine: true,
      },

      // Works in both browser and Node.js
      // Using 'typeof self !== "undefined" ? self : this' to handle strict mode
      globalObject: 'typeof self !== "undefined" ? self : this',

      // Clean the dist folder before each build
      clean: true,
    },

    resolve: {
      extensions: ['.tsx', '.ts', '.jsx', '.js', '.json'],
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },

    module: {
      rules: [
        // TypeScript/JavaScript with Babel
        {
          test: /\.(ts|tsx|js|jsx)$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: {
              presets: [
                ['@babel/preset-env', { targets: 'defaults' }],
                // Use 'classic' runtime for UMD bundles to avoid react/jsx-runtime
                // internal API dependencies that differ between React versions
                ['@babel/preset-react', { runtime: 'classic' }],
                '@babel/preset-typescript',
              ],
            },
          },
        },

        // CSS
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader', 'postcss-loader'],
        },

        // Assets (inline small files)
        {
          test: /\.(png|jpg|gif|svg|woff|woff2|eot|ttf|otf)$/,
          type: 'asset/inline',
        },
      ],
    },

    // IMPORTANT: Don't bundle React - it's provided by the Core
    externals: {
      react: {
        commonjs: 'react',
        commonjs2: 'react',
        amd: 'React',
        root: 'React',
      },
      'react-dom': {
        commonjs: 'react-dom',
        commonjs2: 'react-dom',
        amd: 'ReactDOM',
        root: 'ReactDOM',
      },
      // Externalize the SDK if used
      '@8020flex/sdk': {
        commonjs: '@8020flex/sdk',
        commonjs2: '@8020flex/sdk',
        amd: 'FlexSDK',
        root: 'FlexSDK',
      },
    },

    optimization: {
      minimize: isProduction,
      minimizer: [
        new TerserPlugin({
          terserOptions: {
            compress: {
              drop_console: isProduction,
            },
          },
        }),
      ],
    },

    // Development server for testing
    devServer: {
      static: {
        directory: path.resolve(__dirname, 'dist'),
      },
      port: 3001,
      hot: true,
      headers: {
        // Allow cross-origin loading from Core
        'Access-Control-Allow-Origin': '*',
      },
    },
  };
};
