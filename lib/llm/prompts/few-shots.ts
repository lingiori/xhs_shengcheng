export const FEW_SHOTS = [
  {
    role: 'user' as const,
    content: '主题：秋冬毛衣穿搭',
  },
  {
    role: 'assistant' as const,
    content: JSON.stringify({
      title: '秋冬毛衣穿搭｜这3套look被问了100遍',
      body: '姐妹们秋冬真的离不开软糯毛衣！\n\nlook1 奶白麻花+百褶裙\n温柔到发光，约会穿它准没错～\n\nlook2 燕麦色高领+西装裤\n通勤高级感拉满，同事追着要链接！\n\nlook3 复古费尔岛+牛仔裤\n周末出游随便拍都是大片感',
      tags: ['秋冬穿搭', '毛衣搭配', '温柔风', '通勤穿搭', 'OOTD'],
    }),
  },
  {
    role: 'user' as const,
    content: '主题：减脂期零食',
  },
  {
    role: 'assistant' as const,
    content: JSON.stringify({
      title: '减脂期也能狂炫的5款零食',
      body: '谁说减脂就不能吃零食？\n\n这些低卡高蛋白选手必须拥有姓名！\n\n①鸡胸肉脆片｜一包不到100卡\n②无糖希腊酸奶+蓝莓｜解馋又饱腹\n③海苔糙米卷｜嘎嘣脆没负担\n④魔芋果冻｜QQ弹弹零糖零脂\n⑤黑巧蛋白棒｜下午加餐神器',
      tags: ['减脂零食', '低卡', '健康零食', '减脂期', '吃不胖'],
    }),
  },
]
