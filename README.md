# Smart Stationary Vending Machine with Google Sheets Integration



![Vending Machine Circuit](images/Assembly.jpg)

![Vending Machine Circuit](images/Circuit_View.jpg)

![Vending Machine Circuit](images/Vending_Machine_Circuit.png)

An ESP32-powered smart vending machine designed for dispensing stationary products using a touchscreen interface and RFID authentication system.

The system integrates directly with **Google Sheets** for:

* 👤 User management
* 💰 Balance management
* 📦 Product stock tracking
* 🧾 Purchase history
* ⏱ Dispense timing control
* 💵 Dynamic price updates

The machine operates as a cloud-connected vending platform with real-time spreadsheet synchronization.

---

# 🚀 Features

## 🖥 Touchscreen User Interface

Interactive TFT touch display for:

* Product browsing
* Product selection
* Purchase confirmation
* User feedback
* Balance display

---

## 🪪 RFID Authentication

RFID-based access system:

* User verification
* Balance checking
* Purchase authorization

---

## ☁ Google Sheets Cloud Database

All vending data is stored and managed using Google Sheets:

* Products
* Prices
* Stock
* User balances
* Purchase history

---

## 💰 Dynamic Pricing System

Prices can be updated directly from the spreadsheet without changing firmware.

---

## 📦 Automatic Inventory Management

Stock levels automatically decrease after successful purchases.

---

## ⏱ Product Dispense Timing

Each product can have its own motor dispense timing.

---

## 📊 Sales Logging

Every transaction is recorded with:

* Timestamp
* User
* Purchased items
* Total cost
* Updated balance

---

## 🔄 Real-Time Synchronization

ESP32 communicates with Google Apps Script APIs over WiFi.

---

# 🛠 Hardware Used

| Component              | Purpose             |
| ---------------------- | ------------------- |
| ESP32 Dev Board        | Main controller     |
| 3.5" TFT Touch Display | User interface      |
| RC522 RFID Reader      | User authentication |
| Motor Driver / Relay   | Product dispensing  |
| DC Motors / Servos     | Product release     |
| WiFi Network           | Cloud communication |
| Power Supply           | System power        |

---

# 📂 Firmware Structure

| File                             | Description                   |
| -------------------------------- | ----------------------------- |
| `Stationary_Vending_Machine.ino` | Main project                  |
| `display(4).ino`                 | TFT display interface         |
| `touch.ino`                      | Touchscreen handling          |
| `UID.ino`                        | RFID verification             |
| `purchase.ino`                   | Purchase logic                |
| `price.ino`                      | Product pricing               |
| `dispense.ino`                   | Product dispensing            |
| `http(1).ino`                    | HTTP communication            |
| `icons_rgb565.h`                 | Product icons and UI graphics |

The project also includes custom RGB565 UI icons for the touchscreen interface. 

---

# 🧠 System Workflow

```text
RFID CARD SCAN
       ↓
USER VERIFICATION
       ↓
DOWNLOAD PRODUCT DATA
       ↓
TOUCHSCREEN PRODUCT SELECTION
       ↓
BALANCE CHECK
       ↓
PRODUCT DISPENSING
       ↓
GOOGLE SHEETS UPDATE
       ↓
TRANSACTION LOGGING
```

---

# ☁ Google Sheets Integration

The vending machine uses:

* Google Sheets
* Google Apps Script
* HTTP API requests

to maintain cloud synchronization.

---

# 📄 Required Google Spreadsheet Structure

Create a Google Spreadsheet with the following sheet names exactly:

| Sheet Name |
| ---------- |
| `Users`    |
| `Products` |
| `History`  |

These names are required by the Apps Script backend. 

---

# 👤 Users Sheet Structure

Create a sheet named:

```text
Users
```

Add the following columns:

| Column  | Description   |
| ------- | ------------- |
| UID     | RFID card UID |
| Name    | User name     |
| Balance | User balance  |

Example:

| UID      | Name     | Balance |
| -------- | -------- | ------- |
| A1B2C3D4 | Tonmoy   | 500     |
| D4E5F6G7 | Student1 | 250     |

---

# 📦 Products Sheet Structure

Create a sheet named:

```text
Products
```

Add the following columns:

| Column  | Description           |
| ------- | --------------------- |
| Product | Product name          |
| Price   | Product price         |
| Stock   | Available quantity    |
| TimeMs  | Dispense motor timing |

Example:

| Product  | Price | Stock | TimeMs |
| -------- | ----- | ----- | ------ |
| Pen      | 10    | 50    | 800    |
| Stapler  | 120   | 12    | 1500   |
| Notebook | 80    | 20    | 2000   |

---

# 🧾 History Sheet Structure

Create a sheet named:

```text
History
```

Add the following columns:

| Column        | Description       |
| ------------- | ----------------- |
| Timestamp     | Purchase time     |
| UID           | RFID UID          |
| Name          | User name         |
| ItemsJSON     | Purchased items   |
| Total         | Purchase cost     |
| BalanceBefore | Previous balance  |
| BalanceAfter  | Remaining balance |
| StocksBefore  | Previous stock    |
| StocksAfter   | Updated stock     |

Example:

| Timestamp  | UID      | Name   | Total |
| ---------- | -------- | ------ | ----- |
| 2026-05-20 | A1B2C3D4 | Tonmoy | 150   |

---

# ⚙ Google Apps Script Setup

The included Apps Script backend handles:

* User verification
* Product retrieval
* Purchase validation
* Balance update
* Stock update
* History logging

The Apps Script implementation is included in:

```text
appscript_for_spreadsheet.js
```



---

# 🛠 How To Connect Google Sheets

## Step 1 — Create Spreadsheet

Create a new Google Spreadsheet.

---

## Step 2 — Create Sheets

Add:

* `Users`
* `Products`
* `History`

---

## Step 3 — Open Apps Script

From Google Sheets:

```text
Extensions → Apps Script
```

---

## Step 4 — Paste Apps Script Code

Paste contents of:

```text
appscript_for_spreadsheet.js
```

---

## Step 5 — Update Spreadsheet ID

Replace:

```javascript
const SPREADSHEET_ID = 'put your own spreadsheet id here';
```

with your spreadsheet ID.

Example Spreadsheet URL:

```text
https://docs.google.com/spreadsheets/d/1abcXYZ123456/edit
```

Spreadsheet ID:

```text
1abcXYZ123456
```

---

## Step 6 — Deploy Web App

Deploy using:

```text
Deploy → New Deployment
```

Settings:

| Option     | Value  |
| ---------- | ------ |
| Execute As | Me     |
| Access     | Anyone |

---

## Step 7 — Copy Web App URL

After deployment, copy:

```text
https://script.google.com/macros/s/XXXXXXXX/exec
```

---

## Step 8 — Add URL to ESP32 Code

Paste the URL into your ESP32 firmware.

---

# 🌐 API Endpoints

The Apps Script backend supports:

## Verify RFID User

```text
?action=verify&uid=XXXX
```

Returns:

* User validity
* Name
* Balance

---

## Download Product Data

```text
?action=prices
```

Returns:

* Prices
* Stock
* Dispense timings

---

## Purchase Request

POST request:

```json
{
  "action": "purchase",
  "uid": "A1B2C3D4",
  "total": 100,
  "items": {
    "Pen": 2
  }
}
```

---

# 🖥 Touchscreen Interface Features

The UI includes:

* Product icons
* Product prices
* Shopping interface
* Balance display
* Purchase summary
* Confirmation dialogs

---

# 📡 RFID Authentication Flow

```text
RFID Scan
    ↓
Google Sheet Verification
    ↓
Balance Check
    ↓
Access Granted
```

---

# 📦 Product Dispensing Logic

Each product can have:

* Individual motor
* Individual servo
* Custom dispense timing

controlled by:

```text
TimeMs
```

from Google Sheets.

---

# 🔒 Smart Inventory Management

The machine automatically:

* Prevents out-of-stock purchases
* Prevents low-balance purchases
* Updates inventory after every sale

---

# 🧾 Purchase Logging Example

```json
{
  "Pen": 2,
  "Notebook": 1
}
```

stored inside:

* `ItemsJSON`

column.

---

# 🎓 Educational Applications

Useful for learning:

* IoT systems
* Cloud databases
* Google Apps Script
* ESP32 networking
* RFID systems
* Smart automation
* Touchscreen UI design
* Embedded web communication

---

# 🔮 Future Improvements

Possible upgrades:

* QR payment integration
* Mobile app support
* Face recognition login
* Receipt printer
* Voice assistant
* Camera monitoring
* AI-based demand prediction
* Remote dashboard
* Admin control panel

---

# ⚠ Disclaimer

This project is intended for:

* Educational purposes
* Research
* STEM learning
* Prototype vending automation

---

# 👨‍💻 Author

Developed by **Fazle Elahi Tonmoy**

Interests:

* Robotics
* Embedded Systems
* IoT Automation
* Smart Machines
* Cloud-Connected Hardware

---

# 📄 License

MIT License

```text
MIT License © 2026 Fazle Elahi Tonmoy
```
