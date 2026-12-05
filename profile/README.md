<!-- Breakpoints follow the width GitHub gives the profile (measured): viewport minus 113px below
     768px, then viewport minus 381px, capped at 846px. -->

<picture>
  <source media="(max-width: 520px)" srcset="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/banner-narrow.svg">
  <source media="(min-width: 768px) and (max-width: 805px)" srcset="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/banner-narrow.svg">
  <source media="(max-width: 1140px)" srcset="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/banner-medium.svg">
  <img alt="wakait — 万物皆可 Rust + Go。面向 CTF 的开源工具集，覆盖 Web、取证、密码学与隐写。" src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/banner-wide.svg" width="100%">
</picture>

## 关于 wakait

wakait 是一个面向 CTF 与授权安全研究的开源工具组织，信条是「万物皆可 Rust + Go」。我们围绕 **Web、取证、密码学与隐写** 四个方向打造独立的命令行工具，偏好编译型语言、单文件交付，以及能被脚本稳定调用的接口。

## 工具矩阵

<!-- Icons come in pairs tagged #gh-dark-mode-only and #gh-light-mode-only: github.com hides the
     one that does not match the visitor's colour mode. A <picture> with prefers-color-scheme is
     deliberately not used for them, because it follows the operating-system theme instead of
     the GitHub theme. -->

<table>
  <tr>
    <td width="63"><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-web-dark.svg#gh-dark-mode-only" width="36" alt=""><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-web-light.svg#gh-light-mode-only" width="36" alt=""></td>
    <td><a href="https://github.com/wakait/WebKiller-Leak"><b>WebKiller-Leak</b></a> <code>Web</code> · <code>Go</code><br>只读式 Web 信息泄露侦察：并发探测 <code>.git</code>、<code>.DS_Store</code>、SVN 等泄露点，还原 Git 仓库并扫描提交历史与工作区，可选联动 gitleaks。</td>
  </tr>
  <tr>
    <td width="63"><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-forensics-dark.svg#gh-dark-mode-only" width="36" alt=""><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-forensics-light.svg#gh-light-mode-only" width="36" alt=""></td>
    <td><a href="https://github.com/wakait/ForensicsKiller-autopsy-zhcn"><b>ForensicsKiller-autopsy-zhcn</b></a> <code>Forensics</code> · <code>Python</code><br>Autopsy 4.23.1 简体中文语言包：覆盖 180 个 bundle、约 8900 条目；不改官方安装包、不重编译，一键安装、一键回滚。</td>
  </tr>
  <tr>
    <td width="63"><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-crypto-dark.svg#gh-dark-mode-only" width="36" alt=""><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-crypto-light.svg#gh-light-mode-only" width="36" alt=""></td>
    <td><a href="https://github.com/wakait/CryptoKiller-RsaSoha"><b>CryptoKiller-RsaSoha</b></a> <code>Crypto</code> · <code>Rust</code><br>面向 CTF 的 Windows RSA 工具：基于 RsaCracker，支持 RSA、X509、OpenSSH、PKCS 等密钥格式；默认读取 <code>data.txt</code>，提供 JSON 输出与明确的退出码。</td>
  </tr>
  <tr>
    <td width="63"><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-misc-dark.svg#gh-dark-mode-only" width="36" alt=""><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-misc-light.svg#gh-light-mode-only" width="36" alt=""></td>
    <td><a href="https://github.com/wakait/MiscKiller-picsteg-rs"><b>MiscKiller-picsteg-rs</b></a> <code>Misc</code> · <code>Rust</code><br>图片隐写一体化工具：LSB 检测、卡方攻击、文件雕刻、元数据检查、宽高爆破与多算法载荷提取；单文件、零运行时依赖、跨平台。</td>
  </tr>
</table>

## 工程原则

<table>
  <tr>
    <td width="63"><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-shield-dark.svg#gh-dark-mode-only" width="36" alt=""><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-shield-light.svg#gh-light-mode-only" width="36" alt=""></td>
    <td><b>授权优先</b><br>Web 与 RSA 工具在文档首页写明适用范围：仅用于已授权的靶场、教学实验与安全研究；侦察只发送只读的 GET/HEAD 请求。</td>
  </tr>
  <tr>
    <td width="63"><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-bounds-dark.svg#gh-dark-mode-only" width="36" alt=""><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-bounds-light.svg#gh-light-mode-only" width="36" alt=""></td>
    <td><b>边界透明</b><br>隐写工具为每项能力标注「能力边界」：无法验证的结论不做断言，启发式检测明确标注为非确定性结论。</td>
  </tr>
  <tr>
    <td width="63"><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-rollback-dark.svg#gh-dark-mode-only" width="36" alt=""><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-rollback-light.svg#gh-light-mode-only" width="36" alt=""></td>
    <td><b>可回滚、可校验</b><br>语言包安装前自动备份，回滚前逐项校验 SHA256；Web 工具的发行页附带 <code>SHA256SUMS.txt</code>。</td>
  </tr>
  <tr>
    <td width="63"><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-terminal-dark.svg#gh-dark-mode-only" width="36" alt=""><img src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/icon-terminal-light.svg#gh-light-mode-only" width="36" alt=""></td>
    <td><b>面向自动化</b><br>JSON 输出与明确的退出码便于被其他程序调用；每次推送与 Pull Request 都由 CI 完成构建、测试与打包。</td>
  </tr>
</table>

## 使用边界

> wakait 下的工具仅用于已授权的 CTF 靶场、教学实验、安全研究与自有资产。使用前请确认已获得目标方的明确授权，并遵守当地法律。

<picture>
  <source media="(max-width: 520px)" srcset="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/footer-narrow.svg">
  <source media="(min-width: 768px) and (max-width: 805px)" srcset="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/footer-narrow.svg">
  <img alt="wakait · 万物皆可 Rust + Go" src="https://raw.githubusercontent.com/wakait/.github/main/profile/assets/footer-wide.svg" width="100%">
</picture>
