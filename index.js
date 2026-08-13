// dsh-cue-plugin —— 插件入口。
//
// 这是一个可安装的"组合包(bundle)"：通过 cordis.patch.yml 声明一个配置层，
// 被 profile 列出后，框架会加载并调用这里的 apply()。
//
// TODO: 把 name 换成有意义的标识，在 apply() 里实现你的逻辑。

export const name = 'cue-plugin'

// 如果你的插件要使用框架服务（比如注册工具），声明依赖：
// export const inject = ['tools']

export function apply(ctx) {
  console.log('[cue-plugin] plugin loaded!')

  // 示例：注册一个工具（需要 inject = ['tools']，并安装 @deepseek-ai/dsh-tools）
  // ctx.tools.register(defineTool({
  //   name: 'cue',
  //   description: 'TODO: 描述这个工具做什么',
  //   parameters: {
  //     // TODO: 定义参数
  //   },
  //   output: {
  //     schema: { type: 'string' },
  //     render: (_args, value) => [{ type: 'text', text: value }],
  //   },
  //   async execute(args) {
  //     return 'TODO: 返回结果'
  //   },
  // }))
}
