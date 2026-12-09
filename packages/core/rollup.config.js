import resolve from '@rollup/plugin-node-resolve'
import commonjs from '@rollup/plugin-commonjs'
import typescript from '@rollup/plugin-typescript'
import dts from 'rollup-plugin-dts'
import replace from '@rollup/plugin-replace'
import del from 'rollup-plugin-delete'

const cleanDist = del({ targets: 'dist/**/*', dot: true });

export default [
  // 主库 JS 构建
  {
    input: 'src/index.ts',
    output: [
      { file: 'dist/index.js', format: 'esm' },
      { file: 'dist/index.cjs', format: 'cjs', exports: 'named' }
    ],
    external: ['playwright', 'proxy-chain', 'winston', 'axios', 'socks-proxy-agent'],
    plugins: [
      cleanDist,
      replace({
        __AUTO_CORE_ENV__: true, // 自动环境变量
        preventAssignment: true
      }),
      resolve({ extensions: ['.ts', '.js'] }),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' })
    ]
  },

  // 主库类型声明
  {
    input: 'src/index.ts',
    output: [{ file: 'dist/index.d.ts', format: 'es' }],
    plugins: [dts()]
  },

  // 子进程 JS 构建
  {
    input: 'src/workers/index.ts',
    output: [
      { file: 'dist/workers/index.js', format: 'esm' },
      { file: 'dist/workers/index.cjs', format: 'cjs', exports: 'named' }
    ],
    external: ['playwright', 'proxy-chain', 'winston', 'axios', 'socks-proxy-agent'],
    plugins: [
      resolve({ extensions: ['.ts', '.js'] }),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' })
    ]
  },

  // 子进程类型声明
  {
    input: 'src/workers/index.ts',
    output: {
      file: 'dist/workers/index.d.ts',
      format: 'es'
    },
    plugins: [dts()]
  }
]
