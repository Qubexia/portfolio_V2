import Turn from "@/components/turn";
import { page } from "@/lib/seo";
import { inLang, type Lang } from "@/lib/site/lang";
import { privacyTitle } from "@/lib/site/titles";
import type { Pair } from "@/lib/site/types";
import "@/app/(en)/review/review.css";

export const privacy = (lang: Lang) => page(lang, "/privacy", privacyTitle, ["What the BLACKCODE site collects, why, and how to have it removed.", "ما الذي يجمعه موقع BLACKCODE، ولماذا، وكيف تطلب حذفه."]);

/* It says what the code does today. Whoever adds analytics, ads or a new form changes it first, with the date. */
const DATE: Pair = ["Last updated: 27 December 2026", "آخر تحديث: 27 ديسمبر 2026"];
const PARTS: [Pair, Pair[]][] = [
  [["What you send us", "ما ترسله إلينا"], [
    ["When you send a request, we receive your name, your email or phone number, and what you tell us about your project.", "عندما ترسل طلبًا، يصلنا اسمك وإيميلك أو رقم هاتفك، وما تكتبه لنا عن مشروعك."],
    ["If you send the request through the assistant, your conversation with it comes along.", "وإذا أرسلت الطلب من خلال المساعد الذكي، تصلنا محادثتك معه أيضًا."],
    ["When the assistant has no answer to a question, we keep the text of the question so we can improve its answers. We do not attach a name or a contact to it.", "وعندما لا يجد المساعد إجابة عن سؤال، نحتفظ بنص السؤال لنحسّن إجاباته، دون أن نربطه باسم أو وسيلة تواصل."],
  ]],
  [["Client reviews", "آراء العملاء"], [
    ["If you write a review, we publish your name, your job or company, the project and your words, after you agree. The email or number you leave is never published. It only helps us make sure the review is yours.", "إذا كتبت رأيك فينا، ننشر اسمك وعملك أو شركتك والمشروع وما كتبته، بعد موافقتك. أما الإيميل أو الرقم الذي تتركه فلا ننشره أبدًا، وهو لنتأكد فقط أن الرأي منك."],
  ]],
  [["How we use it", "كيف نستخدمه"], [
    ["To answer you, and to prepare and carry out your project. We do not sell your data, and we do not give it to advertisers.", "لنرد عليك، ولنجهّز مشروعك وننفّذه. لا نبيع بياناتك، ولا نعطيها لجهات إعلانية."],
    ["The companies that host our site and our email process this data for us, only to run these services.", "الشركات التي تستضيف موقعنا وبريدنا تعالج هذه البيانات نيابة عنا، لتشغيل هذه الخدمات فقط."],
  ]],
  [["Counting visits", "عدّ الزيارات"], [
    ["We count visits to know which projects and pages are useful. We note the page opened, how long it stayed on the screen, the site you came from, your country, whether you are on a phone or a computer, the language, and whether you opened a project's site, the assistant, the request form or a contact link.", "نعدّ الزيارات لنعرف أي المشاريع والصفحات تفيد الزوار. نسجّل الصفحة التي فُتحت، ومدة بقائها على الشاشة، والموقع الذي جئت منه، وبلدك، وهل تتصفح من هاتف أم كمبيوتر، واللغة، وهل فتحت موقع أحد المشاريع أو المساعد أو نموذج الطلب أو إحدى وسائل التواصل."],
    ["We do this ourselves, without cookies and without an outside company. Your address and browser type are turned into a code that changes every day, and we do not keep them. Once the day's key is replaced, the code cannot be tied to you or to another day's visit. We delete these records after 13 months.", "نفعل ذلك بأنفسنا، دون ملفات تعريف الارتباط ودون شركة خارجية. يتحول عنوانك ونوع متصفحك إلى رمز يتغير كل يوم، ولا نحتفظ بهما. وبعد استبدال مفتاح اليوم لا يمكن ربط الرمز بك ولا بزيارة في يوم آخر. ونحذف هذه السجلات بعد 13 شهرًا."],
  ]],
  [["On your device", "على جهازك"], [
    ["The site remembers the language you chose, and that the assistant has already greeted you. It has no advertising cookies, and it does not follow you to other sites. If that changes, we will update this page first.", "يتذكر الموقع اللغة التي اخترتها، وأن المساعد رحّب بك من قبل. لا توجد فيه ملفات تتبّع إعلانية، ولا يتابعك في مواقع أخرى. وإذا تغيّر ذلك، نحدّث هذه الصفحة أولًا."],
    ["Your internet address is used when you send a message, to stop repeated sending, and to count visits as described above. The hosting company may also keep it in its technical logs.", "نستخدم عنوان الإنترنت الخاص بك عند إرسال رسالة لمنع الإرسال المتكرر، ولعدّ الزيارات كما شرحنا، وقد تحتفظ به شركة الاستضافة في سجلاتها التقنية."],
  ]],
  [["How long we keep it, and your choices", "مدة الاحتفاظ، وما يحق لك"], [
    ["We keep your request as long as we need it to talk with you and work on your project. You can ask us at any time for a copy of your data, to correct it, or to delete it.", "نحتفظ بطلبك ما دمنا نحتاجه للتواصل معك والعمل على مشروعك. ويمكنك في أي وقت أن تطلب نسخة من بياناتك، أو تصحيحها، أو حذفها."],
  ]],
];
export default function Privacy({ lang }: { lang: Lang }) {
  const two = (t: Pair) => t[lang === "ar" ? 1 : 0];
  return (
    <main className="rvp prv">
      <header><a className="logo" href={inLang("/", lang)} aria-label="BLACKCODE"><i /><b /></a><Turn lang={lang} /></header>
      <h1>{two(["Your privacy", "خصوصيتك"])}</h1>
      <p>{two(["BLACKCODE is a software company in Cairo. This is what our site collects, and why.", "BLACKCODE شركة برمجيات في القاهرة. هذا ما يجمعه موقعنا، ولماذا."])}</p>
      {PARTS.map(([title, texts]) => <section key={title[0]}><h2>{two(title)}</h2>{texts.map((t) => <p key={t[0]}>{two(t)}</p>)}</section>)}
      <p>{two(["Write to us at", "راسلنا على"])} <a className="u" dir="ltr" href="mailto:info@black-code.tech">info@black-code.tech</a></p>
      <small>{two(DATE)}</small>
    </main>
  );
}
