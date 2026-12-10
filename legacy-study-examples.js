// Campus English 原創例句試行補充，僅供詞庫顯示；索引為既有 senseKey。
export const legacyStudyExamples = {
  "apple": {
    "pattern": "an apple / slice an apple",
    "register": "一般用語",
    "example": [
      "An apple fell from the tree.",
      "一顆蘋果從樹上掉了下來。"
    ]
  },
  "borrow": {
    "pattern": "borrow + 物品 / borrow + 物品 + from + 人",
    "register": "一般用語",
    "example": [
      "Can I borrow your ruler?",
      "我可以借一下你的尺嗎？"
    ]
  },
  "quiet": {
    "pattern": "be quiet / a quiet place",
    "register": "一般用語",
    "example": [
      "The street is quiet at night.",
      "這條街晚上很安靜。"
    ]
  },
  "breakfast": {
    "pattern": "have breakfast / for breakfast",
    "register": "一般用語",
    "example": [
      "We have breakfast together on Sundays.",
      "我們星期日會一起吃早餐。"
    ]
  },
  "carry": {
    "pattern": "carry + 物品 / carry + 物品 + to + 地點",
    "register": "一般用語",
    "example": [
      "Can you carry this box upstairs?",
      "你能把這個箱子搬到樓上嗎？"
    ]
  },
  "empty": {
    "pattern": "be empty / an empty + 容器",
    "register": "一般用語",
    "example": [
      "The bottle was empty, so Nora filled it with water before leaving the house.",
      "瓶子是空的，所以諾拉出門前先把它裝滿水。"
    ]
  },
  "window": {
    "pattern": "open the window / by the window",
    "register": "一般用語",
    "example": [
      "I like to sit by the window.",
      "我喜歡坐在窗邊。"
    ]
  },
  "thirsty": {
    "pattern": "feel thirsty / get thirsty",
    "register": "一般用語",
    "example": [
      "I'm thirsty after our walk.",
      "我們走完路後，我覺得口渴。"
    ]
  },
  "choose": {
    "pattern": "choose + 名詞 / choose between A and B",
    "register": "一般用語",
    "example": [
      "Choose a seat near the aisle.",
      "請選一個靠走道的座位。"
    ]
  },
  "cheap": {
    "pattern": "a cheap + 商品 / be cheap",
    "register": "一般用語",
    "example": [
      "We found a cheap umbrella at the shop near the station before it started to rain.",
      "我們趁下雨前，在車站附近的店裡找到一把便宜的雨傘。"
    ]
  },
  "bread": {
    "pattern": "a loaf of bread / a slice of bread",
    "register": "一般用語",
    "example": [
      "This bread smells good.",
      "這麵包聞起來很香。"
    ]
  },
  "cup": {
    "pattern": "a cup of + 飲品 / pour into a cup",
    "register": "一般用語",
    "example": [
      "My cup is on the desk.",
      "我的杯子在書桌上。"
    ]
  },
  "hungry": {
    "pattern": "feel hungry / be hungry",
    "register": "一般用語",
    "example": [
      "I'm hungry after school.",
      "我放學後肚子餓。"
    ]
  },
  "wash": {
    "pattern": "wash + 物品 / wash one's hands",
    "register": "一般用語",
    "example": [
      "I wash my bike on Saturdays.",
      "我星期六會洗腳踏車。"
    ]
  },
  "door": {
    "pattern": "open the door / close the door",
    "register": "一般用語",
    "example": [
      "Please close the door quietly.",
      "請輕輕把門關上。"
    ]
  },
  "chair": {
    "pattern": "sit on a chair / pull up a chair",
    "register": "一般用語",
    "example": [
      "There's a chair beside the bed.",
      "床邊有一張椅子。"
    ]
  },
  "key": {
    "pattern": "a key to + 門或鎖 / a spare key",
    "register": "一般用語",
    "example": [
      "I left my key at home.",
      "我把鑰匙忘在家裡了。"
    ]
  },
  "clean": {
    "pattern": "be clean / a clean + 物品",
    "register": "一般用語",
    "example": [
      "Put on a clean shirt.",
      "穿上一件乾淨的襯衫。"
    ]
  },
  "pencil": {
    "pattern": "write with a pencil / sharpen a pencil",
    "register": "一般用語",
    "example": [
      "I wrote my name with a pencil.",
      "我用鉛筆寫下自己的名字。"
    ]
  },
  "lesson": {
    "pattern": "a lesson on + 主題 / a music lesson",
    "register": "一般用語",
    "example": [
      "Our music lesson starts at ten.",
      "我們的音樂課十點開始。"
    ]
  },
  "answer": {
    "pattern": "answer a question / answer in English",
    "register": "一般用語",
    "example": [
      "Please answer in English.",
      "請用英語回答。"
    ]
  },
  "early": {
    "pattern": "be early / be early for + 活動",
    "register": "一般用語",
    "example": [
      "We were early for the meeting.",
      "我們提早到會場了。"
    ]
  },
  "wet": {
    "pattern": "be wet / get wet",
    "register": "一般用語",
    "example": [
      "My socks are wet from the rain.",
      "我的襪子被雨淋濕了。"
    ]
  },
  "share": {
    "pattern": "share + 物品 + with + 人 / share a room",
    "register": "一般用語",
    "example": [
      "I share a room with my sister.",
      "我和姊姊共用一間房。"
    ]
  }
};

// 僅補充詞庫例句，保留原題幹、翻譯、選項及題目數；後續編審資料優先。
export const withLegacyStudyExamples = (w, id) => {
  if (w.studyExamples) return w;
  if (!Object.hasOwn(legacyStudyExamples, id)) return w;
  const {pattern, register, example} = legacyStudyExamples[id];
  const original = [w.sentence.replace('___', w.word), w.translation];
  const tokenCount = text => (text.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) ?? []).length;
  const studyExamples = tokenCount(example[0]) < tokenCount(original[0]) ? [example, original] : [original, example];
  return {...w, pattern, register, studyExamples};
};
