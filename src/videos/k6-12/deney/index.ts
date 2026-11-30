// نسخ تجربة «Daha iyi yap» الـ 11 (v000 = الطلب الأول) متل ما كتبها Claude بالزبط، بلا ولا تعديل.
import { Scene as V000 } from "./V000";
import { Scene as V001 } from "./V001";
import { Scene as V002 } from "./V002";
import { Scene as V003 } from "./V003";
import { Scene as V004 } from "./V004";
import { Scene as V005 } from "./V005";
import { Scene as V006 } from "./V006";
import { Scene as V007 } from "./V007";
import { Scene as V008 } from "./V008";
import { Scene as V009 } from "./V009";
import { Scene as V010 } from "./V010";
export const VERSIONS = [V000, V001, V002, V003, V004, V005, V006, V007, V008, V009, V010];
// نسخ «مصلّحة» للعرض بس: نفس الكود بالزبط مع سطر واحد مقلوب (مدى interpolate) لنشوف شو كان رح يطلع. مش جزء من التجربة.
import { Scene as F002 } from "./F002";
import { Scene as F003 } from "./F003";
import { Scene as F004 } from "./F004";
import { Scene as F005 } from "./F005";
import { Scene as F006 } from "./F006";
import { Scene as F007 } from "./F007";
import { Scene as F008 } from "./F008";
import { Scene as F009 } from "./F009";
import { Scene as F010 } from "./F010";
export const FIXED = [V000, V001, F002, F003, F004, F005, F006, F007, F008, F009, F010];
// نسخة المخرج: نفس v000 + رسالة وحدة فيها 4 ملاحظات (ضو، حياة، عمق، اللحظة الكبيرة).
import { Scene as Y4 } from "./Y4";
export { Y4 };
