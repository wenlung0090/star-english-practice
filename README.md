# Star 的英文練習樂園

把小孩的紙本英文考卷轉成的線上互動練習網站。純 HTML/CSS/JS，不需伺服器，用 GitHub Pages 免費部署。

## 本機開啟

直接用瀏覽器打開 `index.html` 即可（不需安裝任何東西）。

## 新增新的考卷題目

1. 把新的考卷照片放到這個資料夾（照片不會被上傳，`.gitignore` 已排除）。
2. 請 Claude 讀取照片，依照 `data.js` 裡的格式（`wordbank` / `spelling` / `cloze` 三種題型）新增一個 exercise 物件到 `EXERCISES` 陣列。
3. 存檔後，`git add -A && git commit -m "add new exercise" && git push`，GitHub Pages 會自動更新。
