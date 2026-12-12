const D = {
ru: {
 "nav.live":"Камера","nav.classes":"Классы","nav.settings":"Модель",
 "btn.start":"Старт камеры","btn.stop":"Стоп","btn.photo":"Проверить фото",
 "st.idle":"готово","st.loading":"загрузка модели…","st.running":"работает","st.error":"ошибка",
 "msg.idle":"Нажми «Старт камеры» или проверь фото","msg.loading":"Загружаю модель…","msg.none":"Объектов не найдено","msg.err":"Ошибка: {m}",
 "cnt":"Найдено: {n}","fps":"{ms} мс на кадр",
 "alert":"⚠ Нарушение: {x}",
 "cls.title":"Классы модели","cls.help":"Модель умеет находить только объекты из этого списка. Всё, чего здесь нет, она не увидит — сколько ни показывай. Галочки скрывают лишнее на экране.",
 "cls.all":"Выбрать все","cls.none":"Снять все","cls.office":"офис",
 "cls.missing":"Чего НЕТ в COCO-модели","cls.missingList":"монитор (есть только «tv»), стол-письменный (есть «dining table»), доска, принтер, наушники, ручка, папка, шлем/каска, жилет, очки защитные, перчатки",
 "cls.custom":"Своя модель: {n} классов",
 "set.title":"Модель","set.conf":"Порог уверенности","set.iou":"Порог перекрытия (NMS)","set.size":"Размер входа","set.mirror":"Зеркало",
 "set.current":"Сейчас: {m}","set.coco":"Стандартная: YOLOv8n (COCO, 80 классов)","set.file":"Своя модель (.onnx, например best.onnx)","set.names":"Имена классов (читаются из файла автоматически; можно исправить, через запятую, по порядку)","set.load":"Загрузить свою модель","set.reset":"Вернуть стандартную",
 "set.hint":"Своя модель из SiteGuard: yolo export model=best.pt format=onnx imgsz=640 opset=12. Имена классов — в data.yaml.",
 "set.privacy":"Видео и фото обрабатываются только на устройстве, никуда не отправляются.","set.lang":"Язык",
 "loaded":"Модель загружена: {m}","needNames":"В файле нет имён классов — впиши их вручную","namesFound":"Имена классов найдены в файле: {n}","foot":"Демо-прототип. Для реального контроля СИЗ нужна проверка точности на твоих данных."
},
en: {
 "nav.live":"Camera","nav.classes":"Classes","nav.settings":"Model",
 "btn.start":"Start camera","btn.stop":"Stop","btn.photo":"Test a photo",
 "st.idle":"ready","st.loading":"loading model…","st.running":"running","st.error":"error",
 "msg.idle":"Tap “Start camera” or test a photo","msg.loading":"Loading the model…","msg.none":"No objects found","msg.err":"Error: {m}",
 "cnt":"Found: {n}","fps":"{ms} ms per frame",
 "alert":"⚠ Violation: {x}",
 "cls.title":"Model classes","cls.help":"The model can only find objects from this list. Anything missing here it will never see, however long you show it. The checkboxes only hide things on screen.",
 "cls.all":"Select all","cls.none":"Clear all","cls.office":"office",
 "cls.missing":"What is NOT in the COCO model","cls.missingList":"monitor (only “tv” exists), a desk (only “dining table”), whiteboard, printer, headphones, pen, folder, hard hat, hi-vis vest, safety glasses, gloves",
 "cls.custom":"Custom model: {n} classes",
 "set.title":"Model","set.conf":"Confidence threshold","set.iou":"Overlap threshold (NMS)","set.size":"Input size","set.mirror":"Mirror",
 "set.current":"Current: {m}","set.coco":"Default: YOLOv8n (COCO, 80 classes)","set.file":"Your model (.onnx, e.g. best.onnx)","set.names":"Class names (read from the file automatically; edit if needed, comma-separated, in order)","set.load":"Load my model","set.reset":"Back to default",
 "set.hint":"Your SiteGuard model: yolo export model=best.pt format=onnx imgsz=640 opset=12. Class names are in data.yaml.",
 "set.privacy":"Video and photos are processed on the device only and never uploaded.","set.lang":"Language",
 "loaded":"Model loaded: {m}","needNames":"No class names in the file — type them in","namesFound":"Class names found in the file: {n}","foot":"Demo prototype. Real PPE control needs accuracy testing on your own data."
},
kk: {
 "nav.live":"Камера","nav.classes":"Кластар","nav.settings":"Модель",
 "btn.start":"Камераны қосу","btn.stop":"Тоқтату","btn.photo":"Фотоны тексеру",
 "st.idle":"дайын","st.loading":"модель жүктелуде…","st.running":"жұмыс істеп тұр","st.error":"қате",
 "msg.idle":"«Камераны қосу» түймесін бас немесе фото тексер","msg.loading":"Модель жүктелуде…","msg.none":"Нысан табылмады","msg.err":"Қате: {m}",
 "cnt":"Табылды: {n}","fps":"Кадрға {ms} мс",
 "alert":"⚠ Бұзушылық: {x}",
 "cls.title":"Модель кластары","cls.help":"Модель тек осы тізімдегі нысандарды таба алады. Мұнда жоқ нәрсені қанша көрсетсең де көрмейді. Құсбелгілер экрандағы артық нәрсені жасырады.",
 "cls.all":"Барлығын таңдау","cls.none":"Барлығын алу","cls.office":"кеңсе",
 "cls.missing":"COCO моделінде НЕМЕСЕ жоқ нәрселер","cls.missingList":"монитор (тек «tv» бар), жазу үстелі (тек «dining table»), тақта, принтер, құлаққап, қалам, папка, каска, жилет, қорғаныс көзілдірігі, қолғап",
 "cls.custom":"Өз моделің: {n} класс",
 "set.title":"Модель","set.conf":"Сенімділік шегі","set.iou":"Қабаттасу шегі (NMS)","set.size":"Кіріс өлшемі","set.mirror":"Айна",
 "set.current":"Қазір: {m}","set.coco":"Стандартты: YOLOv8n (COCO, 80 класс)","set.file":"Өз моделің (.onnx, мысалы best.onnx)","set.names":"Класс атаулары (файлдан автоматты оқылады; қажет болса түзет, үтір арқылы, ретімен)","set.load":"Өз моделімді жүктеу","set.reset":"Стандартқа қайтару",
 "set.hint":"SiteGuard моделі: yolo export model=best.pt format=onnx imgsz=640 opset=12. Класс атаулары data.yaml ішінде.",
 "set.privacy":"Бейне мен фото тек құрылғыда өңделеді, ешқайда жіберілмейді.","set.lang":"Тіл",
 "loaded":"Модель жүктелді: {m}","needNames":"Файлда класс атаулары жоқ — қолмен енгіз","namesFound":"Класс атаулары файлдан табылды: {n}","foot":"Демо-прототип. Нақты ЖҚҚ бақылауы үшін өз деректеріңде дәлдікті тексеру керек."
}};
const KEY="siteguard:lang";
let lang=(()=>{try{const s=localStorage.getItem(KEY);if(D[s])return s}catch{}const n=(navigator.language||"ru").slice(0,2);return D[n]?n:"ru"})();
export const getLang=()=>lang;
export const t=(k,p={})=>{let s=D[lang][k]??D.ru[k]??k;for(const x in p)s=s.replaceAll(`{${x}}`,p[x]);return s};
export function applyI18n(){document.querySelectorAll("[data-i18n]").forEach(e=>e.textContent=t(e.dataset.i18n));document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lang===lang)));document.documentElement.lang=lang}
export function setLang(l){if(!D[l])return;lang=l;try{localStorage.setItem(KEY,l)}catch{}applyI18n();window.dispatchEvent(new Event("langchange"))}
