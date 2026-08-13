# dsh-cue-plugin

TODO: 描述这个插件做什么。

## 安装到 profile 并运行

```sh
# 1. 装进一个 profile（首次会自动初始化）
dsh plugin --profile demo add ./dsh-cue-plugin

# 2. 只验证配置层、不启动
dsh --profile demo --dump-config

# 3. 启动
dsh --profile demo
```

## 卸载

```sh
dsh plugin --profile demo remove dsh-cue-plugin
```

## 参考

- 教程原文（基础）：https://deepseek-harness.github.io/deepseek-harness/develop/basic/
- 本地存档：`../deepseek-harness-tutorial/`（`basic/教程合集.md`）
