# 用 AI 與 `lean-minilib` 學習 Lean 4 形式化數學證明

這份 README 記錄兩件核心問題：

1. **我看懂了 Lean 到底在證明什麼？**
2. **為什麼通過檢查後，就可以算是「證明完畢」？**

---

## 一、專案角色分工：AI、`lean-minilib` 與 Lean Kernel

在傳統寫證明時，寫的人與審核的人都是人腦；在 **AI + `lean-minilib` + Lean 4** 的工作流中，四個角色各自負責不同的事：

| 角色 | 負責什麼 | 需要信任它嗎？ |
| :--- | :--- | :--- |
| **人類（學習者）** | 定義想證的命題、把大問題拆成小引理、確認「程式碼寫的命題」符合數學原意 | **必須把關** |
| **AI（LLM / Agent）** | 解釋證明策略、查詢或提示既有定理、生成與修補 Lean 程式碼／tactic | **不需信任**（錯了會被編譯器擋下） |
| **`lean-minilib`** | `ccc-lean` 維護的輕量版數學函式庫（定位為 *small mathlib*），適合入門閱讀，也可在搭配 `ccc-lean/leanai` 的 prover 時作為定理檢索語料，避免一開始就背負完整 `mathlib4` 的編譯與體積成本 | **需審閱定義與公理** |
| **Lean 4 Kernel** | 檢查最終組裝出來的「證明項（proof term）」是否嚴格符合該命題的型別規則 | **最小信任核心（TCB）** |

> **一句話總結**：AI 負責「猜與寫」，Lean Kernel 負責「驗」；你不需相信 AI 有沒有產生幻覺，只要相信那顆體積很小、且可被第三方重寫複驗的核心。

---

## 二、我看懂了 Lean 證明什麼？

### 核心觀念：命題即型別，證明即程式（Curry-Howard 同構）

Lean 4 既是程式語言，也是證明助手。它背後的地基是**依賴型別理論（Dependent Type Theory）**與 **Curry-Howard 同構（Propositions as Types, Proofs as Programs）**：

* **一個數學命題 $P$**，在 Lean 裡就是一個**型別（Type，屬於 `Prop`）**。
* **一段對 $P$ 的證明**，在 Lean 裡就是一個**型別為 $P$ 的程式／值（Term）**。
* **「$P$ 為真且已證明」**，等價於**「你能寫出一個能通過型別檢查、且不靠偷渡假設的項，它的型別剛好就是 $P$」**。

常見邏輯符號在程式型別中的對應關係：

| 數學邏輯 | Lean 4 / 型別理論對應 | 直覺理解 |
| :--- | :--- | :--- |
| 蘊含 $P \to Q$ | 函式型別 `P → Q` | 給我一個 $P$ 的證明，我就還你一個 $Q$ 的證明 |
| 且 $P \land Q$ | 乘積型別 `Prod`（`P × Q`） | 一對資料，同時裝著 $P$ 的證明與 $Q$ 的證明 |
| 或 $P \lor Q$ | 和型別 `Sum`（`P ⊕ Q`） | 附帶標籤的選擇：不是 $P$ 的證明，就是 $Q$ 的證明 |
| 全稱 $\forall x,\, P(x)$ | 依賴函式型別 | 給你任意值 $x$，都能回傳對應 $P(x)$ 的證明 |
| 存在 $\exists x,\, P(x)$ | 配對（值 + 證明） | 交出具體的見證值 $x$，並附上「$x$ 滿足 $P(x)$」的證明 |

---

### 三個最小範例：看懂 Lean 真正檢查了什麼

以下程式碼只使用 Lean 4 核心（不需安裝完整 `mathlib4`），可以直接貼進 [live.lean-lang.org](https://live.lean-lang.org/) 或 VS Code 執行。

#### 範例 1：定義上相等（`rfl`）

```lean
theorem two_add_two : 2 + 2 = 4 := rfl
```

* **Lean 檢查了什麼？** `rfl`（reflexivity，自反性）會把等號兩邊依定義展開化簡，發現左邊的 `2 + 2` 與右邊的 `4` 在定義上是同一個項，因此不用額外步驟就能直接成立。
* **反例**：如果寫 `2 + 2 = 5 := rfl`，編譯器會直接報錯拒絕（`Not a definitional equality`），Lean 不接受任何「顯然成立」的跳步。

#### 範例 2：為什麼 `n + 0 = n` 可以 `rfl`，但 `0 + n = n` 卻不行？（歸納法）

```lean
-- n + 0 = n：Lean 定義加法時對「右邊」做遞迴，右邊是 0 就直接化簡成 n
theorem add_zero_right (n : Nat) : n + 0 = n := rfl

-- 0 + n = n：右邊是未知的 n，無法直接化簡，必須用結構歸納法
theorem zero_add_left (n : Nat) : 0 + n = n := by
  induction n with
  | zero => rfl
  | succ k ih => rw [Nat.add_succ, ih]
```

* **關鍵體悟**：在 Lean 裡，不能靠舉例（`0 + 1 = 1`、`0 + 2 = 2`）來宣稱「對所有自然數都成立」；而且因為 `Nat.add` 是檢查右側引數來遞迴定義的，`0 + n` 沒辦法直接化簡。
* **Tactic 做了什麼？** `by` 會啟動策略模式（Tactic Mode）：
  * `induction n` 把目標拆成基底情況 `zero`（`0 + 0 = 0`，用 `rfl` 關掉）與歸納步驟 `succ k ih`。
  * `ih` 是歸納假設 `0 + k = k`。
  * `rw [Nat.add_succ, ih]` 先把 `0 + (k + 1)` 改寫成 `(0 + k) + 1`，再用 `ih` 替換成 `k + 1`，等號兩邊相等後自動收斂。

#### 範例 3：命題邏輯「證明就是寫函式」

```lean
-- Term Mode：直接寫出一個「收下前提、組出結論」的函式
theorem modus_ponens (P Q : Prop) (hp : P) (hpq : P → Q) : Q :=
  hpq hp

theorem imp_trans (P Q R : Prop) : (P → Q) → (Q → R) → (P → R) :=
  fun hpq hqr hp => hqr (hpq hp)

-- Tactic Mode：只是換種互動方式構造同樣的函式
example (x y : Nat) : x = x → y = y → x = y → y = x := by
  intros _ _ hxy
  exact hxy.symm
```

* **Lean 檢查了什麼？** 在 `imp_trans` 裡，你不是在寫作文，而是在寫一個型別安全的高階函式：收進 `P → Q`、`Q → R`、`P`，依序套用得到 `R`。**這個函式只要能通過型別檢查，邏輯推演就必然合法。**

---

## 三、為何那樣就算「證明完畢」？

新手最容易誤以為：「VS Code 沒有紅線、編譯有過，就代表證明完畢。」**其實這是錯的。** 真正的「證明完畢」必須同時滿足下面四關：

### 1. 所有證明目標已清空（Proof Term 完整）
在 Tactic 模式下，每一條 tactic 都只是幫你一步步把 `⊢` 後面的目標改寫並消去，直到出現 `All goals completed`。底層真正產生出來的，依然是一份純粹的證明項（proof term）——所以 **tactic 本身寫得醜或複雜都沒關係，最終都會交給 Kernel 重新型別檢查。**

### 2. `#print axioms` 稽核通過（抓出 `sorry` 與偷渡公理）
VS Code 的**藍色雙勾**與 `lake build` 通過，**不足以保證證明沒有作弊**，因為 `sorry` 只是警告（warning），編譯仍然會成功，甚至當你的定理依賴了別的含 `sorry` 的檔案時，藍色雙勾還是會亮起來。

因此，必須對關鍵定理加上 `#print axioms`：

```lean
theorem cheat : 1 = 2 := by sorry
theorem honest : 1 + 1 = 2 := rfl

#print axioms cheat          -- 出現 [sorryAx]：證明還沒寫完！
#print axioms honest         -- 不依賴任何額外公理
#print axioms zero_add_left  -- 不依賴任何額外公理
```

判讀標準如下：

* **✅ 可接受（Kernel-only）**：輸出顯示 `does not depend on any axioms`，或僅依賴 Lean 4 的三個標準公理：
  * `propext`（命題外延性）
  * `Classical.choice`（選擇公理，引入排中律時會用到）
  * `Quot.sound`（商型別健全性）
* **❌ 不可接受／信任範圍擴大**：
  * `sorryAx`：證明或某個相依引理裡藏了 `sorry`（未完成）。
  * **自訂 `axiom`**：等同把沒證明的結論當成免費前提，如果自相矛盾甚至能直接推出 `False`。
  * **`native_decide`（名稱含 `_native` 的公理）**：結果來自執行編譯後的程式而非純 kernel 推理，信任基礎擴大到編譯器與 runtime，外部驗證器也無法獨立檢查。
  * **`debug.skipKernelTC`**：可以繞過 kernel 檢查直接塞進宣告，連 `#print axioms` 都抓不到；因此高保證驗證會另外用外部檢查器複驗。

### 3. 可由多個獨立 Kernel 重複驗證
Lean 的優勢在於 **Trusted Computing Base（最小信任基礎）**極小。除了官方的 C++ kernel 之外，還有社群以不同語言獨立實作的檢查器（例如 Rust 的 `nanoda`、`nanobruijn`，以及 Lean 寫的 `lean4lean`）。搭配 `lean4checker` 或 `comparator` 等外部檢查工具，就能防止環境被竄改或單一 kernel 出現 bug。

### 4. 最關鍵的一關：確認「證明的題目」就是「你想問的題目」
Kernel 只能保證一件事：**檔案裡寫出來的那句型別陳述，確實被證明了**。它完全不知道你是不是把定義寫歪、把「存在」寫成廢話，或者偷偷放寬了前提。
這也是為什麼學習與合作時必須：
* **儘量引用既有標準定義**（例如 `lean-minilib` 或 `Mathlib` 既有的定義，而不是讓 AI 自己重定義一遍概念）。
* **人工逐字確認 `theorem` 的型別簽章**，確保它真的對應原本想證明的數學命題。

---

## 四、用 AI 與 `lean-minilib` 動手練習的流程

1. **準備環境**：使用 VS Code 安裝 Lean 4 擴充套件，本機則可用 `elan` 與 `lake` 管理版本與建置。
2. **取得 `lean-minilib`**：
   ```bash
   git clone https://github.com/ccc-lean/lean-minilib.git
   cd lean-minilib
   code .
   ```
   打開其中的 Lean 檔案後，把游標逐行移動到 `by` 區塊內，觀察右側 **Lean Infoview** 如何消去目標。若要更熟練基本 tactic，也可以先玩官方推薦的瀏覽器遊戲 **Natural Number Game**，或搭配 **Loogle** / **LeanSearch** 查詢引理。
3. **與 AI 協作的固定檢查迴圈**：
   * **固定陳述**：先把 `theorem 名稱 : 命題` 寫死，不准 AI 改題目。
   * **請 AI 建議策略與程式碼**：要求它同時解釋每一步 tactic 如何改變 Infoview 的目標。
   * **本地驗證**：執行 `lake build`（全專案）或 `lake env lean <檔案路徑>.lean`（單檔快速檢查與看輸出）。
   * **防作弊稽核**：在檔案末尾加上 `#print axioms <定理名稱>`，並用 `grep` 確認專案中沒有殘留 `sorry`。
   * **回寫人類理解**：在自己的 README 裡，用白話記下「這條定理在講什麼」與「關鍵的一步（例如對哪個引數做歸納、用了哪條既有引理）」，確認自己是真的看懂，而不只是拿到綠燈。

---

## 五、參考資源

* [lean-minilib (GitHub)](https://github.com/ccc-lean/lean-minilib)
* [Lean 4 線上編輯器 (live.lean-lang.org)](https://live.lean-lang.org/)
* [A machine can now prove theorems that took us 300 years to solve (YouTube)](https://www.youtube.com/watch?v=1fNzQn5V0aA)
