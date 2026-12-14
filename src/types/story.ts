export interface StoryTexts {
  lockTitle: string;
  lockSubtitle: string;
  lockHint: string;

  act1Label: string;
  act1Title: string;
  act1Body: string;
  act1Button: string;

  act2Label: string;
  act2Title: string;
  act2Body: string;
  act2CompleteNote: string;

  act3Label: string;
  act3Title: string;
  act3Body: string;
  act3GiftCue: string;

  act4Label: string;
  act4Title: string;
  act4Body: string;

  act5Heading: string;
  act5Name: string;
  act5Letter: string;
  act5Signature: string;
}

export const DEFAULT_STORY_TEXTS: StoryTexts = {
  lockTitle: 'ပျော်ရွှင်ဖွယ် မွေးနေ့လေးပါ သဲသဲလေး',
  lockSubtitle: 'သီရိကိုကို • Thiri Ko Ko',
  lockHint: 'နှလုံးသားလေးကို ၁.၅ စက္ကန့် ဖိထားပြီး ဖွင့်လိုက်ပါ',

  act1Label: 'ACT I • SHWEDAGON MORNING',
  act1Title: 'ရွှေတိဂုံမနက်ခင်း ဆုတောင်းမေတ္တာ',
  act1Body:
    'မွေးနေ့မနက်ခင်းလေးမှာ ရွှေတိဂုံဘုရား ပန်းကပ်လှူရင်း သဲသဲလေးရဲ့ စိတ်နှလုံး အမြဲအေးချမ်းကြည်လင်ပြီး ရွှေရောင်လို တောက်ပနေပါစေလို့ ဆုတောင်းပေးပါတယ်။',
  act1Button: 'ဆုတောင်းမီးပွားလေးများ အပေါ်သို့ ပို့ဆောင်ပါ',

  act2Label: 'ACT II • 12 MONTHLY ROSES',
  act2Title: 'လတိုင်းပေးခဲ့တဲ့ နှင်းဆီနီ ၁၂ ပွင့်',
  act2Body:
    'ကော်ဖီဆိုင်လေးထဲက အမှတ်တရတွေနဲ့ လတိုင်း Monthsary ရောက်တိုင်း ကိုယ်ပေးခဲ့တဲ့ နှင်းဆီနီလေးတွေက သဲသဲလေးကို ချစ်တဲ့အချစ်တွေ အမြဲသစ်လွင်နေစေဖို့ပါ။',
  act2CompleteNote: 'နှင်းဆီနီ ၁၂ ပွင့်လုံး သဲသဲလေးအတွက် ပွင့်လန်းသွားပါပြီ ❤️',

  act3Label: 'ACT III • MAKE A WISH',
  act3Title: 'မွေးနေ့ကိတ်မီးမှုတ်ပြီး လျှို့ဝှက်လက်ဆောင်ဖွင့်မယ်',
  act3Body:
    'ဖယောင်းတိုင်လေးကို မိုက်ကရိုဖုန်းနဲ့ မှုတ်လိုက်ပါ (သို့မဟုတ်) တို့ထိပြီး ဆုတောင်းလေး တောင်းလိုက်ပါနော်။',
  act3GiftCue:
    'ဖုန်းမျက်နှာပြင်ပေါ်မှာ လျှို့ဝှက်ထားတဲ့ လက်ဆောင်လေးကို အပြင်မှာ ကိုယ်တိုင်ပေးချင်လို့… အခုပဲ မျက်လုံးလေး ခဏမှိတ်ပြီး ကိုယ့်ကို မော့ကြည့်လိုက်ပါဦး သဲသဲလေး ❤️',

  act4Label: 'ACT IV • SKY LANTERN NIGHT',
  act4Title: 'ကောင်းကင်ယံသို့ မီးပုံးပျံဆုတောင်းများ',
  act4Body:
    'ညကောင်းကင်ပေါ်ကို တို့ထိပြီး ရွှေရောင်မီးပုံးပျံလေးတွေ လွှတ်တင်လိုက်ပါ။ ကိုယ်တို့နှစ်ယောက်ရဲ့ အိပ်မက်တွေ အတူတူ ထွန်းလင်းနေပါစေ။',

  act5Heading: 'ပျော်ရွှင်ဖွယ် မွေးနေ့လေးပါ',
  act5Name: 'သီရိကိုကို (သဲသဲလေး)',
  act5Letter:
    'နေ့ရက်တိုင်းမှာ သဲသဲလေးရဲ့ အပြုံးလေးက ကိုယ့်ကမ္ဘာရဲ့ အလှဆုံးအလင်းရောင်ပါ။ ဒီမွေးနေ့ကစပြီး နောင်နှစ်ပေါင်းများစွာတိုင်အောင် ကိုယ်က သဲသဲလေးဘေးမှာ အမြဲရှိနေပေးမယ်နော်။ အရမ်းချစ်တယ် သဲသဲလေး ❤️',
  act5Signature: 'အမြဲတမ်း ချစ်နေမယ့် ကိုယ်',
};

export const STORAGE_KEY = 'thiri_birthday_story_texts_v1';

export function loadStoryTexts(): StoryTexts {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORY_TEXTS;
    const parsed = JSON.parse(raw) as Partial<StoryTexts>;
    return { ...DEFAULT_STORY_TEXTS, ...parsed };
  } catch {
    return DEFAULT_STORY_TEXTS;
  }
}

export function saveStoryTexts(texts: StoryTexts): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(texts));
  } catch {
    // Ignore storage quota errors
  }
}
