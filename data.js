// 題目資料。要新增新的考卷時，只要在這裡新增一組 exercise，不用改其他程式。
// 每個 exercise 有 type: "wordbank" | "spelling" | "cloze"

const EXERCISES = [
  {
    id: "vocab-test-2",
    title: "Cambridge 單字填空",
    subtitle: "Vocabulary Test 2",
    emoji: "🦜",
    color: "#ff6b6b",
    type: "wordbank",
    wordBank: [
      "clever", "asleep", "vegetable", "moustache", "shopping",
      "take off", "couldn't", "planting", "travel", "uniform"
    ],
    questions: [
      { before: "My grandpa has a big", after: "under his nose.", answer: "moustache" },
      { before: "My friend has a parrot. It can talk. It's really", after: ".", answer: "clever" },
      { before: "A carrot is a", after: ".", answer: "vegetable" },
      { before: "Lily is in the bedroom. Is she", after: "?", answer: "asleep" },
      { before: "We go", after: "every Saturday to buy food.", answer: "shopping" },
      { before: "", after: "your coat. It's hot now.", answer: "take off" },
      { before: "My class teacher", after: "go with us to the zoo because he was sick yesterday.", answer: "couldn't" },
      { before: "I wear a", after: "to school.", answer: "uniform" },
      { before: "Grandpa is", after: "trees in our garden.", answer: "planting" },
      { before: "I wish I can", after: "all over the world in the future.", answer: "travel" }
    ]
  },
  {
    id: "story-cloze",
    title: "小故事克漏字",
    subtitle: "Birthday Surprise",
    emoji: "🥞",
    color: "#4ecdc4",
    type: "cloze",
    text: "They {0} everything very carefully to their mother's bedroom. She was very surprised! 'What are you {1} me?' she asked. 'Your breakfast, Mum. It's our birthday present to you!' Sally said. 'Yes! Here you are! Happy birthday, Mum!' Jack said. 'Wow!' Mum answered. 'Pancakes and coffee! Thank you!'",
    blanks: ["carried", "bringing"],
    hint: "提示：這是在說『之前做的動作』和『現在正在做的動作』喔！"
  },
  {
    id: "spelling",
    title: "拼字大考驗",
    subtitle: "Spell the Words",
    emoji: "✏️",
    color: "#ffd93d",
    type: "spelling",
    questions: [
      { prompt: "星期一", answer: "Monday" },
      { prompt: "星期四", answer: "Thursday" },
      { prompt: "星期五", answer: "Friday" },
      { prompt: "從不", answer: "never" },
      { prompt: "水果", answer: "fruit" },
      { prompt: "沒問題", answer: "all right" },
      { prompt: "只有", answer: "only" },
      { prompt: "電影", answer: "film" },
      { prompt: "最好的", answer: "best" },
      { prompt: "山", answer: "mountain" }
    ]
  }
];

const CHILD_NICKNAME = "Star";
