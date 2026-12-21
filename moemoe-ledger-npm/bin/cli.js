#!/usr/bin/env node
import { MoemoeLedgerClient } from "../index.js";

const [, , command = "list", arg] = process.argv;
const baseUrl = process.env.LEDGER_URL || "https://se2.48085328m.workers.dev";
const client = new MoemoeLedgerClient(baseUrl);

try {
  if (command === "list") {
    const data = await client.listExpenses();
    console.log(JSON.stringify(data, null, 2));
  } else if (command === "add") {
    if (!arg) {
      throw new Error("請提供 JSON 內容（欄位請依 HW9/src/index.ts 調整）");
    }
    const result = await client.addExpense(JSON.parse(arg));
    console.log(JSON.stringify(result, null, 2));
  } else if (command === "delete") {
    if (!arg) {
      throw new Error("請提供要刪除的紀錄 id");
    }
    const result = await client.deleteExpense(arg);
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log("用法：");
    console.log("  moemoe-ledger list");
    console.log("  moemoe-ledger add '<JSON>'");
    console.log("  moemoe-ledger delete <id>");
  }
} catch (err) {
  console.error("執行失敗：", err.message);
  process.exitCode = 1;
}
