/**
 * Vending Machine Apps Script (full)
 * Deploy as Web App (Execute as: Me, Access: Anyone)
 *
 * Sheet assumptions (exact tab / header names):
 *  - Users  : UID | Name | Balance
 *  - Products: Product | Price | Stock | TimeMs
 *  - History: Timestamp | UID | Name | ItemsJSON | Total | BalanceBefore | BalanceAfter | StocksBefore | StocksAfter
 *
 * Endpoints:
 *  GET ?action=verify&uid=...      -> { ok, valid, user: {uid,name,balance} }
 *  GET ?action=prices             -> { ok, prices: { "Stapler": { price, stock, timeMs }, ... } }
 *  POST (JSON) { action: "purchase", uid, total, items: { "Stapler":2, ... } }
 *    -> checks balance & stock, updates, logs history, returns { ok, newBalance, newStocks }
 */

const SPREADSHEET_ID = 'put your own spreadsheet id here';
const SHEET_USERS = 'Users';
const SHEET_PRODUCTS = 'Products';
const SHEET_HISTORY = 'History';

function doGet(e) {
  e = e || { parameter: {} };
  const params = e.parameter;
  const action = (params.action || '').toLowerCase();
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  try {
    if (action === 'verify') {
      const uid = (params.uid || '').trim().toUpperCase();
      if (!uid) return jsonOut({ ok: false, error: 'Missing UID' });
      const user = findUserByUID(ss, uid);
      if (!user) return jsonOut({ ok: true, valid: false });
      return jsonOut({ ok: true, valid: true, user });
    }

    if (action === 'prices') {
      const prices = getProducts(ss);
      return jsonOut({ ok: true, prices });
    }

    return jsonOut({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  let raw = e.postData.contents || '{}';
  if (e.parameter.payload) raw = e.parameter.payload;  // allow form-encoded payload
  const data = JSON.parse(raw);
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const action = (data.action || '').toLowerCase();

    if (action === 'purchase') {
      const uid = (data.uid || '').trim().toUpperCase();
      const items = data.items || {}; // { "Stapler": 1, ... }
      const total = Number(data.total || 0);

      if (!uid) return jsonOut({ ok: false, error: 'Missing uid' });
      if (!total || total <= 0) return jsonOut({ ok: false, error: 'Missing/zero total' });

      const user = findUserByUID(ss, uid);
      if (!user) return jsonOut({ ok: false, error: 'User not found' });

      // Read product sheet
      const shProd = ss.getSheetByName(SHEET_PRODUCTS);
      const prodVals = shProd.getDataRange().getValues();
      const hProd = headerIndex(prodVals[0]);

      const stocksBefore = {};
      const stocksAfter = {};

      for (let k in items) {
        const qty = Number(items[k] || 0);
        let found = false;
        for (let r = 1; r < prodVals.length; r++) {
          if (String(prodVals[r][hProd.Product]) === k) {
            const curStock = Number(prodVals[r][hProd.Stock] || 0);
            stocksBefore[k] = curStock;
            if (qty > curStock)
              return jsonOut({ ok: false, error: 'OUT_OF_STOCK', product: k, available: curStock });
            stocksAfter[k] = curStock - qty;
            found = true;
            break;
          }
        }
        if (!found)
          return jsonOut({ ok: false, error: 'UNKNOWN_PRODUCT', product: k });
      }

      // Check balance
      if (total > user.balance)
        return jsonOut({ ok: false, error: 'LOW_BALANCE', balance: user.balance });

      const balanceBefore = user.balance;
      const balanceAfter = round2(balanceBefore - total);
      setUserBalance(ss, uid, balanceAfter);

      // Update product stocks
      for (let r = 1; r < prodVals.length; r++) {
        const name = prodVals[r][hProd.Product];
        if (stocksAfter.hasOwnProperty(name)) {
          shProd.getRange(r + 1, hProd.Stock + 1).setValue(stocksAfter[name]);
        }
      }

      // Log history
      const hist = ss.getSheetByName(SHEET_HISTORY);
      hist.appendRow([
        new Date(),
        uid,
        user.name,
        JSON.stringify(items),
        total,
        balanceBefore,
        balanceAfter,
        JSON.stringify(stocksBefore),
        JSON.stringify(stocksAfter)
      ]);

      // ✅ Always explicitly return after success
      return jsonOut({
        ok: true,
        newBalance: balanceAfter,
        newStocks: stocksAfter
      });
    }

    // ✅ Explicit return for unknown actions (avoid fallthrough)
    return jsonOut({ ok: false, error: 'Unknown POST action: ' + action });

  } catch (err) {
    // ✅ Always return JSON even on exception
    return jsonOut({ ok: false, error: 'Exception: ' + String(err) });
  }
}


/* ---------- Helpers ---------- */

function findUserByUID(ss, uid) {
  const sh = ss.getSheetByName(SHEET_USERS);
  const vals = sh.getDataRange().getValues();
  const h = headerIndex(vals[0]);
  for (let i = 1; i < vals.length; i++) {
    if (String(vals[i][h.UID]).toUpperCase() === uid) {
      return {
        uid: uid,
        name: vals[i][h.Name],
        balance: Number(vals[i][h.Balance] || 0)
      };
    }
  }
  return null;
}

function setUserBalance(ss, uid, newBalance) {
  const sh = ss.getSheetByName(SHEET_USERS);
  const vals = sh.getDataRange().getValues();
  const h = headerIndex(vals[0]);
  for (let i = 1; i < vals.length; i++) {
    if (String(vals[i][h.UID]).toUpperCase() === uid) {
      sh.getRange(i + 1, h.Balance + 1).setValue(newBalance);
      return true;
    }
  }
  throw new Error('UID not found when setting balance');
}

function getProducts(ss) {
  const sh = ss.getSheetByName(SHEET_PRODUCTS);
  const vals = sh.getDataRange().getValues();
  const h = headerIndex(vals[0]);
  const out = {};
  for (let i = 1; i < vals.length; i++) {
    const name = String(vals[i][h.Product] || '').trim();
    if (!name) continue;
    out[name] = {
      price: Number(vals[i][h.Price] || 0),
      stock: Number(vals[i][h.Stock] || 0),
      timeMs: Number(vals[i][h.TimeMs] || 0)
    };
  }
  return out;
}

function headerIndex(hrow) {
  const m = {};
  hrow.forEach((h, i) => {
    m[String(h).trim()] = i;
  });
  return {
    UID: m['UID'],
    Name: m['Name'],
    Balance: m['Balance'],
    Product: m['Product'],
    Price: m['Price'],
    Stock: m['Stock'],
    TimeMs: m['TimeMs'],
    Timestamp: m['Timestamp'],
    ItemsJSON: m['ItemsJSON'],
    Total: m['Total'],
    BalanceBefore: m['BalanceBefore'],
    BalanceAfter: m['BalanceAfter'],
    StocksBefore: m['StocksBefore'],
    StocksAfter: m['StocksAfter']
  };
}

function round2(n) { return Math.round(n * 100) / 100; }

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
