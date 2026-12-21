export class MoemoeLedgerClient {
  constructor(baseUrl = "https://se2.48085328m.workers.dev") {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  async _request(path, options = {}) {
    const headers = { ...options.headers };
    if (options.body !== undefined && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers,
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status}: ${detail || res.statusText}`);
    }

    const text = await res.text();
    try {
      return text ? JSON.parse(text) : null;
    } catch {
      return text;
    }
  }

  /** 取得所有分帳紀錄（GET /api/expenses） */
  async listExpenses() {
    return this._request("/api/expenses");
  }

  /** 新增一筆分帳紀錄（POST /api/expenses），欄位請對照你的 HW9/src/index.ts */
  async addExpense(expense) {
    return this._request("/api/expenses", {
      method: "POST",
      body: JSON.stringify(expense),
    });
  }

  /** 刪除指定分帳紀錄（DELETE /api/expenses/:id） */
  async deleteExpense(id) {
    if (id === undefined || id === null || id === "") {
      throw new Error("請提供要刪除的紀錄 id");
    }
    return this._request(`/api/expenses/${encodeURIComponent(String(id))}`, {
      method: "DELETE",
    });
  }
}
