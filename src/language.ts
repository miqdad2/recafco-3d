import { readPreference, savePreference } from './preferences'
import { $ } from './ui'
// English UI strings are the keys. Model IDs and camera routes are language-independent.
declare global {
  interface Window {
    startupStatus?: string
  }
}
export const siteLanguage = (() => {
  const arabic = {
    'Interactive 3D': 'تجربة تفاعلية ثلاثية الأبعاد',
    'Starting the 3D engine…': 'جارٍ تشغيل المحرك ثلاثي الأبعاد…',
    'Building the factories…': 'جارٍ إعداد مباني المصانع…',
    'Loading equipment…': 'جارٍ تحميل المعدات…',
    'Preparing machinery…': 'جارٍ تجهيز الآلات…',
    'Setting up the cranes…': 'جارٍ إعداد الرافعات…',
    'Preparing production lines…': 'جارٍ تجهيز خطوط الإنتاج…',
    'Building the offices…': 'جارٍ إعداد المكاتب…',
    'Preparing the main gate…': 'جارٍ تجهيز البوابة الرئيسية…',
    'Positioning workers and vehicles…': 'جارٍ توزيع العمال والمركبات…',
    'Applying Kuwait time and lighting…': 'جارٍ ضبط الإضاءة حسب توقيت الكويت…',
    'Ready to explore': 'الجولة جاهزة',
    'See the workers': 'فريق العمل',
    'Next worker': 'العامل التالي',
    'Previous worker': 'العامل السابق',
    'GRC factory · Rolling out air bubbles': 'مصنع جي آر سي · إزالة فقاعات الهواء',
    'Hollowcore factory · Checking the slab': 'مصنع هولوكور · فحص البلاطة',
    'Maintenance · Welding a joint': 'الصيانة · لحام وصلة',
    'Batching · Turning a valve': 'محطة الخلط · ضبط الصمام',
    'Batching · Checking the mix': 'محطة الخلط · فحص الخلطة',
    'Precast factory · Smoothing a panel': 'مصنع الخرسانة مسبقة الصب · تسوية سطح اللوح',
    'Casting yard · Tightening moulds': 'ساحة الصب · تثبيت القوالب',
    'GRC yard · Finishing steel': 'ساحة الخرسانة المسلحة بالألياف الزجاجية · صقل الفولاذ',
    'Storage yard · Checking stock': 'ساحة التخزين · مراجعة المخزون',
    'Loading yard · Moving pallets': 'ساحة التحميل · نقل الطبليات',
    'Maintenance · Operating the lathe': 'الصيانة · تشغيل المخرطة',
    'Security · Checking a pass': 'الأمن · فحص تصريح الدخول',
    'RECAFCO in 3D · Mina Abdullah, Kuwait': 'ريكافكو ثلاثية الأبعاد · ميناء عبدالله، الكويت',
    'Mina Abdullah, Kuwait': 'ميناء عبدالله، الكويت',
    'RECAFCO · ريكافكو · Since 1976': 'ريكافكو · منذ عام 1976',
    'Real Estate Construction & Fabrication Co.': 'شركة الإنشاءات والتصنيع العقارية',
    'Full screen': 'ملء الشاشة',
    'Exit full screen': 'الخروج من ملء الشاشة',
    'Start walking': 'ابدأ المشي',
    Operations: 'العمليات',
    Headquarters: 'المقر الرئيسي',
    Administration: 'الإدارة',
    Maintenance: 'الصيانة',
    'Batching plant': 'محطة الخلط',
    Batching: 'الخلط',
    Hollowcore: 'هولوكور',
    Precast: 'مسبق الصب',
    'Glass fibre reinforced concrete': 'الخرسانة المسلحة بالألياف الزجاجية',
    GRC: 'جي آر سي',
    'From above': 'من الأعلى',
    'Guided tour': 'جولة تلقائية',
    'Choose your helmet and vest colors': 'اختر لون الخوذة والسترة',
    Helmet: 'الخوذة',
    Vest: 'السترة',
    'How to use': 'طريقة الاستخدام',
    'Site map': 'خريطة الموقع',
    'Gate parking': 'مواقف البوابة',
    'Office parking': 'مواقف المقر',
    'Car shades': 'المظلات',
    'Previous car': 'السيارة السابقة',
    Cars: 'السيارات',
    'Next car': 'السيارة التالية',
    'Date palms': 'النخيل',
    Trees: 'الأشجار',
    'Open site map': 'افتح خريطة الموقع',
    'Mina Abdullah': 'ميناء عبدالله',
    Map: 'الخريطة',
    'Places visited': 'أماكن زرتها',
    Menu: 'القائمة',
    'Explore RECAFCO': 'استكشف ريكافكو',
    'Find a place': 'ابحث عن مكان',
    'Follow a truck': 'تتبّع شاحنة',
    'Trees & palms': 'الأشجار والنخيل',
    Time: 'الوقت',
    'Use Kuwait time and choose the weather yourself': 'استخدم توقيت الكويت واختر الطقس بنفسك',
    'Kuwait time': 'توقيت الكويت',
    'Live time and weather': 'الوقت والطقس الآن',
    'Use the current time and weather in Mina Abdullah': 'استخدم الوقت والطقس الحاليين في ميناء عبدالله',
    Live: 'مباشر',
    'Time of day': 'وقت اليوم',
    'Choose the weather': 'اختر الطقس',
    Clear: 'صافٍ',
    Cloudy: 'غائم',
    Dusty: 'مغبر',
    'Hide names': 'إخفاء الأسماء',
    'Show names': 'إظهار الأسماء',
    'Save photo': 'حفظ صورة',
    'Back to start': 'العودة إلى البداية',
    Outside: 'من الخارج',
    'Pause machines': 'إيقاف الآلات',
    'Start machines': 'تشغيل الآلات',
    'View photo': 'عرض صورة',
    'Enter workshop': 'ادخل الورشة',
    'Enter plant': 'ادخل المحطة',
    'Enter Hollowcore factory': 'ادخل مصنع هولوكور',
    'Watch this step again': 'شاهد هذه الخطوة مجددًا',
    'Watch again': 'إعادة العرض',
    'View tools': 'عرض الأدوات',
    'Show covers': 'إظهار الأغطية',
    'Hide covers': 'إخفاء الأغطية',
    'Close-up': 'عن قرب',
    'This is an example repair.': 'هذا مثال على عملية إصلاح.',
    'Check truck': 'فحص الشاحنة',
    'View order': 'عرض الطلب',
    'The rooms show an example layout.': 'توزيع الغرف هنا للتوضيح.',
    'Previous stop': 'المحطة السابقة',
    'Next stop': 'المحطة التالية',
    'Last stop': 'المحطة الأخيرة',
    'Pause tour': 'إيقاف الجولة مؤقتًا',
    'Resume tour': 'متابعة الجولة',
    'Truck journey': 'رحلة الشاحنة',
    'Leave truck view': 'إنهاء تتبّع الشاحنة',
    Enter: 'الدخول',
    Yard: 'الساحة',
    Load: 'التحميل',
    Return: 'العودة',
    Leave: 'الخروج',
    'Journey time': 'وقت الرحلة',
    Pause: 'إيقاف مؤقت',
    Play: 'تشغيل',
    Replay: 'إعادة',
    'Operations view': 'مبنى العمليات',
    Courtyard: 'مواقف المبنى',
    'AC units': 'وحدات التكييف',
    'Side door': 'الباب الجانبي',
    'Green cranes': 'الرافعات الخضراء',
    'Tying rebar': 'ربط حديد التسليح',
    'Mould clamps': 'تثبيت القوالب',
    'Casting hall': 'صالة الصب',
    'Rebar work': 'تجهيز حديد التسليح',
    'Steel moulds': 'القوالب الفولاذية',
    'Crane hook': 'خطاف الرافعة',
    'Look outside': 'انظر إلى الساحة',
    'Workers tie steel bars into cages and fit them into moulds. The green cranes lift the finished pieces.':
      'يربط العمال قضبان حديد التسليح لتشكيل أقفاص ويضعونها في القوالب. ترفع الرافعات الخضراء القطع الجاهزة.',
    'Yellow forklift': 'الرافعة الشوكية الصفراء',
    'Yellow cranes': 'الرافعات الصفراء',
    'Casting yard': 'ساحة الصب',
    'Office road': 'طريق المبنى',
    'GRC factory view': 'منظر مصنع جي آر سي',
    'Loading bays': 'بوابات التحميل',
    'Work yard': 'ساحة العمل',
    'Wide view': 'منظر عام',
    'Sliding gate': 'البوابة المنزلقة',
    'Change speed': 'تغيير السرعة',
    'Next truck': 'الشاحنة التالية',
    'Company photo': 'صورة من الشركة',
    Walk: 'المشي',
    'Zoom out': 'تصغير',
    'Zoom in': 'تكبير',
    'Close ×': 'إغلاق ×',
    'Cancel ×': 'إلغاء ×',
    'RECAFCO   /   SIMULATION': 'ريكافكو · محاكاة',
    'RECAFCO · PRACTICE ONLY': 'ريكافكو · للتدريب فقط',
    'Hold truck': 'إيقاف الشاحنة',
    'Let truck pass': 'السماح بالمرور',
    'This is a practice check. Tick both boxes to let the truck pass. If you hold it, traffic stops until you check it again and let it pass.':
      'هذا فحص تدريبي. حدّد المربعين للسماح بمرور الشاحنة. إذا أوقفتها، تتوقف حركة البوابة حتى تعيد الفحص وتسمح لها بالمرور.',
    'Simulated operations board': 'شاشة محاكاة العمليات',
    'Put on hold': 'تعليق الطلب',
    'This is a practice order. It stays in your browser and does not affect the real factory.':
      'هذا طلب تدريبي يبقى في متصفحك ولا يؤثر على العمل الفعلي في المصنع.',
    'RECAFCO photo': 'صورة من ريكافكو',
    'This factory photo is for comparison. The workshop layout is an example.':
      'صورة المصنع للمقارنة. توزيع الورشة هنا للتوضيح.',
    'RECAFCO · 2025 company profile / Company photo': 'ريكافكو · ملف الشركة لعام 2025 · صورة من الشركة',
    'Choose a place': 'اختر مكانًا',
    '2025 archive': 'أرشيف 2025',
    'View from above': 'عرض من الأعلى',
    Factories: 'المصانع',
    'Workshop and batching': 'الورشة ومحطة الخلط',
    'HQ and gate': 'المقر والبوابة',
    'GRC factory and offices': 'مصنع جي آر سي والمكاتب',
    'Side view': 'عرض جانبي',
    'Rotate 180°': 'تدوير 180°',
    'This older map switches the labels for Headquarters and Administration. The 3D view uses the updated factory map.':
      'تعكس هذه الخريطة القديمة تسميتي المقر الرئيسي ومبنى الإدارة. يعتمد العرض ثلاثي الأبعاد على خريطة المصنع المحدّثة.',
    'Diagram of the RECAFCO site': 'مخطط موقع ريكافكو',
    Places: 'الأماكن',
    'RECAFCO company profile, 2025 aerial site map': 'خريطة جوية للموقع من ملف ريكافكو لعام 2025',
    'Mina Abdullah, Kuwait · Positions are estimated from the factory map and aerial photo.':
      'ميناء عبدالله، الكويت · المواقع تقريبية بالاستناد إلى خريطة المصنع والصورة الجوية.',
    'from the main gate. Drag to look around. Move with the arrow keys, W A S D or the round control on your screen. Hold Shift to run.':
      'من البوابة الرئيسية. اسحب للنظر حولك. تحرّك بالأسهم أو بمفاتيح W A S D أو بزر التحكم الدائري على الشاشة. اضغط باستمرار على Shift للركض.',
    'shows the whole site. Drag to turn the view. Scroll or pinch to zoom. Drag with the right mouse button to move across the site.':
      'يمكنك رؤية الموقع كله. اسحب لتدوير المشهد. استخدم عجلة الفأرة أو إصبعين للتكبير والتصغير. اسحب بزر الفأرة الأيمن للتنقل.',
    'takes you around the site automatically. Use the arrows to change stops. Press Space to pause or continue.':
      'تأخذك بين أقسام الموقع. استخدم الأسهم لتغيير المحطة. اضغط على مفتاح المسافة للإيقاف المؤقت أو المتابعة.',
    'Find a place.': 'العثور على مكان',
    'Pick a name on the map or in the menu. Inside a building, use the arrows to explore. Press 0 for the entrance or 1 to 4 for a stop.':
      'اختر اسمًا على الخريطة أو في القائمة. داخل المبنى، استخدم الأسهم للتنقل. اضغط 0 للعودة إلى المدخل أو رقمًا من 1 إلى 4 لاختيار محطة.',
    'Time and weather.': 'الوقت والطقس',
    'Live starts automatically with Kuwait time and local weather. Choose Kuwait time to set only the clock. Moving the slider or choosing the weather turns off Live.':
      'يبدأ الوضع المباشر تلقائيًا بتوقيت الكويت والطقس المحلي. اختر «توقيت الكويت» لضبط الساعة فقط. يتوقف الوضع المباشر عند تحريك شريط الوقت أو اختيار الطقس.',
    'Keyboard shortcuts': 'اختصارات لوحة المفاتيح',
    'M opens the map. P shows places visited. Esc opens or closes the menu or closes a window.':
      'اضغط M للخريطة، وP للأماكن التي زرتها، وEsc لفتح القائمة أو إغلاقها أو لإغلاق النافذة.',
    'The factory layout and work steps are examples.': 'توزيع المصنع وخطوات العمل هنا للتوضيح.',
    'Try again': 'حاول مرة أخرى',
    'Preparing the 3D view…': 'جارٍ تجهيز المشهد ثلاثي الأبعاد…',
    'Could not open the factory. Check your connection and use a browser with WebGL 2 enabled.':
      'تعذر فتح المصنع. تحقق من اتصالك بالإنترنت واستخدم متصفحًا يدعم WebGL 2.',
    'Loading the factory…': 'جارٍ تحميل المصنع…',
    Fence: 'السياج',
    'Whole site': 'الموقع كاملًا',
    'Storage yard': 'ساحة التخزين',
    'Main gate': 'البوابة الرئيسية',
    'Main gate parking': 'مواقف البوابة الرئيسية',
    'Covered parking': 'المواقف المظللة',
    'Headquarters parking': 'مواقف المقر الرئيسي',
    Parking: 'مواقف السيارات',
    'No places found': 'لم نجد مكانًا بهذا الاسم',
    'You’ve visited all 10 places.': 'زرت الأماكن العشرة كلها.',
    'Yard road': 'طريق الساحة',
    '4×4 SUV': 'دفع رباعي',
    Sedan: 'سيدان',
    Crossover: 'كروس أوفر',
    Pickup: 'بيك أب',
    'Sport coupe': 'كوبيه رياضية',
    Van: 'فان',
    'Outside workshop': 'الورشة من الخارج',
    'Casting beds': 'خطوط الصب',
    Extruder: 'آلة البثق',
    'Stacked slabs': 'البلاطات المخزنة',
    'Truck road': 'طريق الشاحنات',
    'RECAFCO production buildings': 'مباني الإنتاج في ريكافكو',
    'Previous batching plant': 'محطة الخلط السابقة',
    'Shed storage': 'مخازن المظلات',
    'Mobile crane': 'رافعة متنقلة',
    'Batching yard': 'ساحة محطة الخلط',
    'Access roads': 'طرق الوصول',
    'Control cabin': 'غرفة التحكم',
    'Three white silos store dry cement. The middle silo feeds both mixers through separate screw conveyors.':
      'تخزن ثلاث صوامع بيضاء الأسمنت الجاف. تغذي الصومعة الوسطى الخلاطين عبر ناقلين لولبيين منفصلين.',
    'Hollowcore production bays': 'خطوط إنتاج البلاطات المفرغة',
    'Hollowcore extrusion machine': 'آلة بثق البلاطات المفرغة',
    'Hollowcore cross sections': 'مقاطع البلاطات المفرغة',
    'Red rail-mounted gantry crane': 'رافعة جسرية حمراء تسير على سكك',
    'Yard and crane structure': 'الساحة وهيكل الرافعة',
    'Arrow keys to move · Drag to look around · Shift to run': 'تحرّك بالأسهم · اسحب للنظر حولك · اضغط Shift للركض',
    'Drag to turn · Scroll to zoom · Right-click and drag to move':
      'اسحب للتدوير · استخدم العجلة للتكبير · اسحب بالزر الأيمن للتنقل',
    Thunderstorm: 'عاصفة رعدية',
    Snow: 'ثلوج',
    Showers: 'زخات مطر',
    Rain: 'ممطر',
    Drizzle: 'رذاذ',
    Fog: 'ضباب',
    Haze: 'غشاوة',
    'Mostly clear': 'صافٍ غالبًا',
    'Partly cloudy': 'غائم جزئيًا',
    Overcast: 'غائم كليًا',
    'Weather unavailable': 'بيانات الطقس غير متاحة',
    'Getting local weather…': 'جارٍ تحميل الطقس…',
    'Showing clear weather': 'نعرض طقسًا صافيًا',
    'Showing cloudy weather': 'نعرض طقسًا غائمًا',
    'Showing dusty weather': 'نعرض طقسًا مغبرًا',
    Kuwait: 'الكويت',
    'View company photo': 'عرض صورة من الشركة',
    'View factory photo': 'عرض صورة للمصنع',
    Entrance: 'المدخل',
    'Example security check': 'مثال على الفحص الأمني',
    'This is a practice order.': 'هذا طلب تدريبي.',
    Security: 'الأمن',
    'Factory entrance': 'مدخل المصنع',
    'Headquarters entrance': 'مدخل المقر الرئيسي',
    'Administration entrance': 'مدخل الإدارة',
    'Operations entrance': 'مدخل العمليات',
    'Maintenance workshop': 'ورشة الصيانة',
    'Precast factory': 'مصنع الخرسانة مسبقة الصب',
    'Hollowcore factory': 'مصنع هولوكور',
    'GRC factory': 'مصنع جي آر سي',
    'Walk into the security office or use the arrows to see trucks enter and leave.':
      'ادخل مكتب الأمن أو استخدم الأسهم لمشاهدة دخول الشاحنات وخروجها.',
    'Walk up to the glass doors to open them. Use the arrows to visit each room.':
      'اقترب من الأبواب الزجاجية لتفتح تلقائيًا. استخدم الأسهم لزيارة الغرف.',
    'Follow the arrows to see how a conveyor is repaired.': 'اتبع الأسهم لترى كيف يُصلَح السير الناقل.',
    'Follow the path to the mixers. Select Close-up to see the machines from above.':
      'اتبع المسار إلى الخلاطات. اختر «عن قرب» لرؤية الآلات من الأعلى.',
    'Follow the marked path. Drag to look around or use the arrows to see each step.':
      'اتبع المسار المحدد. اسحب للنظر حولك أو استخدم الأسهم لمشاهدة كل خطوة.',
    'RECAFCO yard': 'ساحة ريكافكو',
    'Factory context': 'صورة للمصنع',
    'Silos and aggregate bins': 'صوامع الأسمنت وحاويات الرمل والحصى',
    'Go back': 'رجوع',
    'Return to the repair': 'العودة إلى الإصلاح',
    'Look at the tools': 'مشاهدة الأدوات',
    Tools: 'الأدوات',
    Workshop: 'الورشة',
    'Moving the hoist': 'تحريك الونش',
    Lifting: 'رفع',
    'Tool moving back': 'رجوع الأداة',
    'Turning the shaft': 'تدوير العمود',
    Welding: 'لحام',
    'Torch moving back': 'رجوع الشعلة',
    'Roller running': 'دوران الأسطوانة',
    Weighing: 'وزن',
    Filling: 'تعبئة',
    Mixing: 'خلط',
    Emptying: 'تفريغ',
    'Moving concrete': 'نقل الخرسانة',
    'Plan this order': 'تخطيط الطلب',
    'Mark as finished': 'تسجيل اكتمال العمل',
    'Send to yard': 'إرسال إلى الساحة',
    'Create ticket': 'إصدار إذن الاستلام',
    'Ready to plan': 'جاهز للتخطيط',
    Planned: 'تم التخطيط',
    'Needs a check': 'بانتظار الفحص',
    Approved: 'تمت الموافقة',
    'Sent to truck': 'تم تحديد الشاحنة',
    'On hold': 'قيد الانتظار',
    'Plan when to make eight Hollowcore slabs. The other rows show example orders.':
      'حدّد موعد إنتاج ثماني بلاطات هولوكور. تعرض الصفوف الأخرى أمثلة لطلبات إضافية.',
    'Watch the mixer, extruder and saw. Choose Mark as finished to move on to the quality check.':
      'شاهد الخلاط وآلة البثق والمنشار. اختر «تسجيل اكتمال العمل» للانتقال إلى فحص الجودة.',
    'Check the test results. Send the slabs to the yard or put the order on hold for another check.':
      'راجع نتائج الاختبار. أرسل البلاطات إلى الساحة أو علّق الطلب لإعادة الفحص.',
    'Choose a truck for the slabs. The numbered dot shows the truck. Gold dots show the cranes.':
      'اختر شاحنة لنقل البلاطات. تشير النقطة المرقّمة إلى الشاحنة والنقاط الذهبية إلى الرافعات.',
    'The order is on hold. Check the test results again before sending the slabs to the yard.':
      'الطلب معلّق. راجع نتائج الاختبار مجددًا قبل إرسال البلاطات إلى الساحة.',
    'Start over': 'بدء من جديد',
    'Finish check': 'إتمام الفحص',
    'Truck leaving': 'شاحنة مغادرة',
    'Truck entering': 'شاحنة داخلة',
    'Check the exit slip': 'راجع إذن الخروج',
    'Check the pickup booking': 'راجع حجز الاستلام',
    'Check the driver’s pass again': 'راجع تصريح السائق مجددًا',
    'Check the driver’s pass': 'راجع تصريح السائق',
    'Keep on hold': 'إبقاء الشاحنة متوقفة',
    'Check again': 'إعادة الفحص',
    'Watch the Hollowcore video ↗': 'شاهد فيديو هولوكور ↗',
    'Watch the factory video (marked as AI) ↗': 'شاهد فيديو المصنع (يحمل علامة الذكاء الاصطناعي) ↗',
    'This photo shows the company. The gate, vehicles and checks are examples.':
      'هذه صورة من الشركة. البوابة والمركبات والفحوصات هنا للتوضيح.',
    'This photo shows the factory. The office and order steps are examples.':
      'هذه صورة للمصنع. المكتب وخطوات الطلب هنا للتوضيح.',
    'This is a company photo. The office layout is an example.': 'هذه صورة من الشركة. توزيع المكتب هنا للتوضيح.',
    'RECAFCO · Company website · Site team': 'ريكافكو · موقع الشركة · فريق الموقع',
    'RECAFCO · About us · Company photo': 'ريكافكو · من نحن · صورة من الشركة',
    'RECAFCO · 2025 company profile · Company photo': 'ريكافكو · ملف الشركة لعام 2025 · صورة من الشركة',
    'RECAFCO · 2025 company profile': 'ريكافكو · ملف الشركة لعام 2025',
    'Hollowcore storage': 'تخزين بلاطات هولوكور',
    'Three-axle trailer carrying a GRC panel': 'مقطورة بثلاثة محاور تنقل لوح جي آر سي',
    'The truck route and loading steps are examples.': 'مسار الشاحنة وخطوات التحميل هنا للتوضيح.',
    'This RECAFCO photo shows how GRC panels travel by truck. The model uses estimated sizes.':
      'تُظهر صورة ريكافكو نقل ألواح جي آر سي بالشاحنة. الأبعاد في النموذج تقريبية.',
    'Truck on hold': 'الشاحنة متوقفة',
    'Gate traffic': 'حركة البوابة',
    'Driver pass': 'تصريح السائق',
    'Load check': 'فحص الحمولة',
    Booking: 'الحجز',
    Opening: 'فتح الحاجز',
    Passing: 'مرور',
    Closing: 'إغلاق الحاجز',
    Waiting: 'انتظار',
    '02 Exit': '02 خروج',
    '01 Entry': '01 دخول',
    SIMULATION: 'محاكاة',
    'SHIFT PLAN': 'خطة الوردية',
    'HC-08 / 8 slabs': 'HC-08 / 8 بلاطات',
    'PC-14 / Panels': 'PC-14 / ألواح',
    'GR-05 / Screens': 'GR-05 / حواجز',
    'Mixer A': 'الخلاط أ',
    'Mixer B': 'الخلاط ب',
    Casting: 'صب',
    Moving: 'نقل',
    'Cross-cut saw': 'منشار القص',
    Cutting: 'قص',
    Reset: 'رجوع',
    'HOLLOWCORE / FACTORY PHOTO': 'هولوكور / صورة المصنع',
    'Order number and drawing': 'رقم الطلب والرسم',
    'Inspection record': 'سجل الفحص',
    'Test record': 'سجل الاختبار',
    Pending: 'بانتظار الفحص',
    Verified: 'تم التحقق',
    'YARD VEHICLES': 'مركبات الساحة',
    '1 truck / 4 cranes / 2 forklifts': 'شاحنة واحدة و4 رافعات ورافعتان شوكيتان',
    'Red mobile crane': 'الرافعة المتنقلة الحمراء',
    'Yellow mobile crane': 'الرافعة المتنقلة الصفراء',
    'Forklift 1': 'الرافعة الشوكية 1',
    'Forklift 2': 'الرافعة الشوكية 2',
    'ASSIGNED TRUCK': 'الشاحنة المخصصة',
    'CHOSEN TRUCK': 'الشاحنة المختارة',
    'Ticket issued': 'صدر إذن الاستلام',
    'Sample assignment': 'اختيار تدريبي',
    'Follow truck': 'تتبّع الشاحنة',
    'Checking the driver’s pass': 'التحقق من تصريح السائق',
    'Checking the pickup booking': 'التحقق من حجز الاستلام',
    'Entry barrier opening': 'رفع حاجز الدخول',
    'Entering the factory': 'دخول المصنع',
    'Parking under the crane': 'الوقوف تحت الرافعة',
    'Lowering the lifting frame': 'إنزال إطار الرفع',
    'Raising the lifting frame': 'رفع إطار الرفع',
    'Returning for slab 2': 'العودة للبلاطة الثانية',
    'Securing the load': 'تثبيت الحمولة',
    'Returning to the main gate': 'العودة إلى البوابة الرئيسية',
    'Stopping at security': 'التوقف عند الأمن',
    'Checking the load and exit slip': 'فحص الحمولة وإذن الخروج',
    'Exit barrier opening': 'رفع حاجز الخروج',
    'Leaving through security': 'المرور من بوابة الخروج',
    'Truck has left the factory': 'غادرت الشاحنة المصنع',
    'GRC factory / Production': 'إنتاج مصنع جي آر سي',
    'Precast factory / Production': 'إنتاج مصنع الخرسانة مسبقة الصب',
    'LINE A': 'الخط أ',
    'LINE B': 'الخط ب',
    SAND: 'رمل',
    GRAVEL: 'حصى',
    STONE: 'حجر',
    VIBRATION: 'الاهتزاز',
    RPM: 'دورة في الدقيقة',
    'Document control': 'مكتب الوثائق',
    'Steel mesh': 'شبكة التسليح',
    'A machine welds the steel mesh. Small supports keep it away from the sides of the mould.':
      'تلحم الآلة أسلاك الحديد لتكوين شبكة. تُبقي قطع صغيرة الشبكة بعيدة عن جوانب القالب.',
    'Steel cage welding': 'لحام قفص التسليح',
    'Pouring concrete': 'صب الخرسانة',
    'A moving container pours concrete around the steel mesh.': 'يتحرك وعاء الصب ليوزّع الخرسانة حول شبكة الحديد.',
    'Precast production bays': 'خطوط إنتاج الخرسانة مسبقة الصب',
    'Smoothing the surface': 'تسوية السطح',
    'A vibrating bar levels the concrete. The panel stays in the mould while it hardens.':
      'يسوّي قضيب هزّاز سطح الخرسانة. يبقى اللوح في القالب حتى يتصلّب.',
    'Reinforcement work': 'أعمال التسليح',
    'Lifting the panel': 'رفع اللوح',
    'Once the panel is strong enough, the crane lifts it by its built-in anchors and moves it to a rack.':
      'عندما يصبح اللوح قويًا بما يكفي، ترفعه الرافعة من نقاط الرفع المثبتة فيه وتنقله إلى الحامل.',
    'Panel storage and gantry crane': 'تخزين الألواح والرافعة الجسرية',
    'Mixing mortar': 'خلط المونة',
    'GRC means glass fibre reinforced concrete. First, the mixer blends cement, sand and water to make mortar.':
      'جي آر سي هي خرسانة مسلّحة بالألياف الزجاجية. أولًا تخلط الآلة الأسمنت والرمل والماء لتحضير المونة.',
    'GRC workshop and mould tables': 'ورشة جي آر سي وطاولات القوالب',
    'Spraying glass fibres': 'رشّ الألياف الزجاجية',
    'The spray head adds thin layers of mortar and chopped glass fibres. These fibres help strengthen the concrete.':
      'يرشّ الجهاز طبقات رقيقة من المونة والألياف الزجاجية المقطّعة لتقوية الخرسانة.',
    'GRC moulding tables': 'طاولات تشكيل جي آر سي',
    'Removing air bubbles': 'إزالة فقاعات الهواء',
    'A roller presses the wet layers together to push out trapped air.':
      'تضغط الأسطوانة على الطبقات الرطبة لطرد الهواء المحبوس بينها.',
    'Curved architectural mould': 'قالب معماري منحني',
    'Decorative panels': 'ألواح الزينة',
    'Once the panel hardens, a crane lifts it onto a frame for finishing and checking.':
      'بعد أن يتصلّب اللوح، ترفعه الرافعة إلى حامل لإكمال التشطيب وفحصه.',
    'GRC geometric screen': 'حاجز زخرفي من جي آر سي',
    'Tightening steel cables': 'شدّ الكابلات الفولاذية',
    'A jack pulls the steel cables tight. The concrete will form around them.':
      'يشدّ الجهاز الكابلات الفولاذية قبل تشكيل الخرسانة حولها.',
    'Hollowcore hall and floor rails': 'صالة هولوكور والسكك الأرضية',
    'Shaping the slab': 'تشكيل البلاطة',
    'The green machine, called an extruder, moves along the rails. It shapes the concrete and leaves six long holes through the slab.':
      'تتحرك الآلة الخضراء، وتُسمّى آلة البثق، على السكك. تشكّل الخرسانة وتترك ست فتحات تمتد بطول البلاطة.',
    'Cutting the slab': 'قصّ البلاطة',
    'After the concrete hardens and the steel tension is released, a water-cooled saw cuts the slab to length.':
      'بعد أن تتصلّب الخرسانة ويُفكّ شدّ الكابلات، يقطع منشار مبرّد بالماء البلاطة بالطول المطلوب.',
    'Cut slabs and hollow sections': 'بلاطات مقصوصة ومقاطع مفرغة',
    'Overhead cranes': 'الرافعات العلوية',
    'Clamps grip the slab. The crane moves it across the hall and lowers it onto supports.':
      'تُمسك الملاقط بالبلاطة، ثم تنقلها الرافعة عبر الصالة وتضعها على الحوامل.',
    'Yellow bridge cranes over the storage bays': 'رافعات جسرية صفراء فوق مناطق التخزين',
    'Conveyor belts': 'السيور الناقلة',
    'Belts carry sand and stone from the bins to containers that weigh each load.':
      'تنقل السيور الرمل والحصى من المخازن إلى حاويات تزن كل دفعة.',
    'Cement silos': 'صوامع الأسمنت',
    'The tall white silos store dry cement. Turning screws move it to a scale above each mixer.':
      'تخزّن الصوامع البيضاء الطويلة الأسمنت الجاف. تنقله لوالب دوّارة إلى ميزان فوق كل خلاط.',
    'RECAFCO silo bank': 'صوامع ريكافكو',
    'Concrete mixers': 'خلاطات الخرسانة',
    'Sand, stone, cement and water go into the mixer. Two shafts turn in opposite directions to mix them.':
      'يدخل الرمل والحصى والأسمنت والماء إلى الخلاط. يدور عمودان في اتجاهين متعاكسين لخلط المواد.',
    'Orange feed hoppers and service deck': 'قواديس التغذية البرتقالية ومنصة الصيانة',
    'Moving the concrete': 'نقل الخرسانة',
    'The mixer empties into a bucket. The bucket takes the concrete to the casting hall and returns empty.':
      'يفرغ الخلاط الخرسانة في دلو ينقلها إلى صالة الصب ثم يعود فارغًا.',
    'Lifting the drive': 'رفع وحدة التشغيل',
    'A hoist lifts the part that powers the conveyor and moves it to a repair stand.':
      'يرفع الونش الوحدة التي تشغّل السير الناقل وينقلها إلى حامل الصيانة.',
    'RECAFCO lifting equipment in the storage bays': 'معدات الرفع في مخازن ريكافكو',
    'Repairing the shaft': 'إصلاح العمود',
    'A lathe spins the shaft. A cutting tool smooths the area where the bearing fits.':
      'تدير المخرطة العمود، وتسوّي أداة القطع السطح الذي يركب عليه المحمل.',
    'Steelwork in RECAFCO’s production hall': 'أعمال الحديد في صالة الإنتاج',
    'Welding a bracket': 'لحام الحامل',
    'A clamp holds the bracket still. The glowing line shows where the welder has joined the metal.':
      'يثبّت المشبك الحامل في مكانه. يبيّن الخط المتوهج موضع لحام القطع المعدنية.',
    'RECAFCO reinforcement welding': 'لحام حديد التسليح في ريكافكو',
    'Testing the roller': 'اختبار الأسطوانة',
    'A motor spins the repaired roller. The gauges show its speed and how much the bearing vibrates.':
      'يدير المحرّك الأسطوانة بعد إصلاحها. تُظهر العدادات سرعة الدوران ومقدار اهتزاز المحمل.',
    'RECAFCO equipment in the Hollowcore yard': 'معدات ريكافكو في ساحة هولوكور',
    Reception: 'الاستقبال',
    'Go right around the desk for the boardroom or left for the design studio.':
      'مرّ من يمين مكتب الاستقبال للوصول إلى قاعة مجلس الإدارة، أو من يساره للوصول إلى استوديو التصميم.',
    'Architectural lighting · RECAFCO': 'الإضاءة المعمارية في ريكافكو',
    'Visitor lounge': 'صالة الزوار',
    'Go through the glass doors to reach the boardroom.': 'اعبر الأبواب الزجاجية للوصول إلى قاعة مجلس الإدارة.',
    'Kuwait skyline · RECAFCO': 'أفق مدينة الكويت',
    Boardroom: 'قاعة مجلس الإدارة',
    'The screen shows the factory and storage yard. The design studio is across the lobby.':
      'تعرض الشاشة المصنع وساحة التخزين. يقع استوديو التصميم في الجهة المقابلة من الردهة.',
    'Production and storage yard': 'ساحة الإنتاج والتخزين',
    'Design studio': 'استوديو التصميم',
    'Look around the desks and GRC samples. The glass doors lead back to reception.':
      'تجوّل بين المكاتب وشاهد عينات جي آر سي. تعيدك الأبواب الزجاجية إلى الاستقبال.',
    'GRC decorative screen': 'حاجز زخرفي من جي آر سي',
    'Visitor reception': 'استقبال الزوار',
    'Follow the middle aisle past the front desk and seats to reach the offices.':
      'اتبع الممر الأوسط وتجاوز مكتب الاستقبال والمقاعد للوصول إلى المكاتب.',
    'RECAFCO production team': 'فريق الإنتاج في ريكافكو',
    'Open office': 'المكتب المفتوح',
    'Walk between the desks to reach the document office.': 'سر بين المكاتب للوصول إلى مكتب الوثائق.',
    'Measuring steelwork · RECAFCO': 'قياس القطع الفولاذية في ريكافكو',
    'Document office': 'مكتب الوثائق',
    'Walk past the shelves, drawing tables and copiers to reach the meeting room.':
      'تجاوز الرفوف وطاولات الرسم وآلات التصوير للوصول إلى غرفة الاجتماعات.',
    'Meeting room': 'غرفة الاجتماعات',
    'The screen shows the factory yard. Walk back along the aisle or press 0 to return to the entrance.':
      'تعرض الشاشة ساحة المصنع. ارجع عبر الممر أو اضغط 0 للعودة إلى المدخل.',
    'Hollowcore storage yard': 'ساحة تخزين بلاطات هولوكور',
    'Shift plan': 'خطة الوردية',
    'Choose View order to plan when the factory will make eight Hollowcore slabs.':
      'اختر «عرض الطلب» لتحديد موعد إنتاج ثماني بلاطات هولوكور.',
    'Precast production and storage': 'إنتاج الخرسانة مسبقة الصب وتخزينها',
    Production: 'الإنتاج',
    'Watch the mixers, extruder and saw. Choose View order to mark the work as finished.':
      'شاهد الخلاطات وآلة البثق والمنشار. اختر «عرض الطلب» لتسجيل انتهاء العمل.',
    'Hollowcore extrusion equipment': 'معدات إنتاج بلاطات هولوكور',
    'Quality check': 'فحص الجودة',
    'Choose View order to check the test results before sending the slabs to the yard.':
      'اختر «عرض الطلب» لمراجعة نتائج الاختبار قبل إرسال البلاطات إلى الساحة.',
    'Hollowcore slabs in storage': 'بلاطات هولوكور في المخزن',
    'Truck selection': 'اختيار الشاحنة',
    'Choose View order to pick a truck for the slabs and create a pickup ticket.':
      'اختر «عرض الطلب» لتحديد شاحنة لنقل البلاطات وإصدار إذن الاستلام.',
    'Gantry cranes in the storage yard': 'الرافعات الجسرية في ساحة التخزين',
    'Entry lane': 'مسار الدخول',
    'The truck stops while security checks the driver’s pass and pickup booking. Then the barrier rises.':
      'تتوقف الشاحنة ليتحقق الأمن من تصريح السائق وحجز الاستلام. ثم يرتفع الحاجز.',
    'RECAFCO production yard': 'ساحة الإنتاج في ريكافكو',
    'Security office': 'مكتب الأمن',
    'The screens show both lanes. Choose Check truck to try a practice check.':
      'تعرض الشاشات مساري الدخول والخروج. اختر «فحص الشاحنة» لتجربة الفحص.',
    'RECAFCO site team': 'فريق الموقع في ريكافكو',
    'Exit lane': 'مسار الخروج',
    'Watch the exit signal. The barrier stays up until the entire truck has passed.':
      'راقب إشارة الخروج. يبقى الحاجز مرفوعًا حتى تمر الشاحنة بالكامل.',
    'Inside the gate': 'داخل البوابة',
    'Choose Follow a truck to see how a truck gets loaded in the storage yard.':
      'اختر «تتبّع شاحنة» لمشاهدة تحميل الشاحنة في ساحة التخزين.',
    'RECAFCO storage yard': 'ساحة تخزين ريكافكو',
  }
  const key = (v: unknown) => String(v).trim().replace(/\s+/g, ' ')
  const words = new Map(Object.entries(arabic).map(([a, b]) => [key(a).toLowerCase(), b]))
  const tr = (v: string) => words.get(key(v).toLowerCase()) ?? String(v)
  const directions: Record<string, string> = {
    N: 'شمال',
    NE: 'شمال شرق',
    E: 'شرق',
    SE: 'جنوب شرق',
    S: 'جنوب',
    SW: 'جنوب غرب',
    W: 'غرب',
    NW: 'شمال غرب',
  }
  const colors: Record<string, string> = {
    Yellow: 'صفراء',
    White: 'بيضاء',
    Red: 'حمراء',
    Blue: 'زرقاء',
    Orange: 'برتقالية',
    Lime: 'خضراء فسفورية',
  }
  // Whole phrases preserve Arabic word order in changing status messages.
  const patterns: [RegExp, (...parts: string[]) => string][] = [
    [/^Gantry (\d+)$/i, (_, n) => 'الرافعة ' + n],
    [/^Bay (\d+)$/i, (_, n) => 'منطقة التحميل ' + n],
    [/^(\w+) (helmet|vest)$/, (_, c, item) => (item === 'helmet' ? 'خوذة ' : 'سترة ') + colors[c]],
    [/^Places visited, (\d+) of 10$/, (_, n) => 'أماكن زرتها، ' + n + ' من 10'],
    [/^You’ve visited (\d+) of 10 places\.$/, (_, n) => 'عدد الأماكن التي زرتها حتى الآن ' + n + ' من 10.'],
    [/^(.*?) →$/, (_, place) => tr(place) + ' ←'],
    [/^Stop (\d+) of (\d+)$/, (_, n, total) => 'المحطة ' + n + ' من ' + total],
    [/^Stop (\d+)$/, (_, n) => 'المحطة ' + n],
    [/^(.+) · (\d+) of 4$/, (_, place, n) => tr(place) + ' · ' + n + ' من 4'],
    [/^Go to (.+)$/, (_, step) => 'انتقل إلى ' + tr(step)],
    [/^Line ([AB]) · (.+)$/, (_, id, stage) => 'الخط ' + (id === 'A' ? 'أ' : 'ب') + ' · ' + tr(stage)],
    [/^(\d+:\d+) (AM|PM)$/, (_, h, part) => h + (part === 'AM' ? ' ص' : ' م')],
    [/^Weather at (.*)$/, (_, time) => 'الطقس عند ' + translate(time)],
    [/^([NESW]+) (\d+) km\/h$/, (_, d, n) => directions[d] + ' ' + n + ' كم/س'],
    [/^(-?\d+)°C · (.+)$/, (_, n, name) => '⁦' + n + '°⁩ · ' + tr(name)],
    [/^In · (.*) \/ Out · (.*)$/, (_, a, b) => 'دخول · ' + tr(a) + ' / خروج · ' + tr(b)],
    [/^HC-08 [·/] (.+)$/, (_, state) => '⁦HC-08⁩ · ' + tr(state)],
    [
      /^Truck (\d+) will carry the eight slabs\..*$/,
      (_, n) => 'ستنقل الشاحنة ' + n + ' البلاطات الثماني. لقد أكملت الطلب التدريبي.',
    ],
    [/^Truck (\d+)$/, (_, n) => 'الشاحنة ' + n],
    [/^Truck (\d+) \/ Bay (\d+)$/, (_, n, b) => 'شاحنة ' + n + ' / منطقة ' + b],
    [
      /^Truck (\d+) \/ (.+)$/,
      (_, n, c) => 'الشاحنة ' + n + ' / ' + (c === 'Empty truck' ? 'فارغة' : 'بلاطتان من هولوكور'),
    ],
    [
      /^(Exit slip|Pickup pass) · (.*)$/,
      (_, p, id) => (p === 'Exit slip' ? 'إذن خروج' : 'إذن استلام') + ' · ⁦' + id + '⁩',
    ],
    [/^Bay (\d+) · Load secured$/, (_, n) => 'منطقة التحميل ' + n + ' · تم تثبيت الحمولة'],
    [/^Pickup at Bay (\d+)$/, (_, n) => 'الاستلام عند منطقة التحميل ' + n],
    [/^Turning toward bay (\d+)$/, (_, n) => 'الانعطاف نحو منطقة التحميل ' + n],
    [/^Driving to bay (\d+)$/, (_, n) => 'التوجه إلى منطقة التحميل ' + n],
    [/^Moving slab (\d+) over the truck$/, (_, n) => 'نقل البلاطة ' + n + ' فوق الشاحنة'],
    [
      /^(Gripping|Lifting|Lowering|Releasing) slab (\d+)$/,
      (_, action, n) =>
        ({ Gripping: 'إمساك', Lifting: 'رفع', Lowering: 'إنزال', Releasing: 'تحرير' })[action] + ' البلاطة ' + n,
    ],
    [/^(\d+) of 2 slabs( · Secured)?$/, (_, n, secured) => 'الحمولة ' + n + ' من 2' + (secured ? ' · مثبّتة' : '')],
    [/^Change speed\. Now (.*)$/, (_, v) => 'تغيير السرعة. السرعة الحالية ' + v],
    [/^(.+) · (.+)$/, (_, a, b) => tr(a) + ' · ' + tr(b)],
  ]
  function translate(value: unknown): string {
    const s = key(value)
    const direct = words.get(s.toLowerCase())
    if (direct) return direct
    for (const [pattern, format] of patterns) {
      const m = s.match(pattern)
      if (m) return format(...m)
    }
    return String(value)
  }
  const params = new URLSearchParams(location.search)
  const requested = params.get('lang')
  const saved = readPreference('language')
  let lang: 'en' | 'ar' = requested === 'en' || requested === 'ar' ? requested : saved === 'ar' ? 'ar' : 'en'
  const text = (v: unknown) => (lang === 'ar' ? translate(v) : String(v))
  const bindings = new Map<Element, Map<string, string>>()
  function set(el: Element, value: string, attr = '') {
    if (!bindings.has(el)) bindings.set(el, new Map())
    bindings.get(el)!.set(attr, value)
    const result = text(value)
    if (attr) {
      if (el.getAttribute(attr) !== result) el.setAttribute(attr, result)
    } else if (el.textContent !== result) el.textContent = result
  }
  // Keep a single English source for each text node, even across repeated switches.
  const staticCopy = new Map<Node, string>()
  const controls: HTMLButtonElement[] = []
  function collect() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (
        !node.parentElement ||
        !node.nodeValue?.trim() ||
        node.parentElement.closest('script,style,svg,.language,#msg,#startup .amount') ||
        bindings.get(node.parentElement)?.has('')
      )
        continue
      if (!staticCopy.has(node)) staticCopy.set(node, node.nodeValue)
    }
    for (const el of document.querySelectorAll('[title],[aria-label],[placeholder],[alt]')) {
      if (el.closest('.language')) continue
      for (const a of ['title', 'aria-label', 'placeholder', 'alt']) {
        if (el.getAttribute(a) && !bindings.get(el)?.has(a)) set(el, el.getAttribute(a)!, a)
      }
    }
  }
  const englishTitle = document.title
  function render() {
    const ar = lang === 'ar'
    document.documentElement.lang = lang
    document.documentElement.dir = ar ? 'rtl' : 'ltr'
    document.title = text(englishTitle)
    if (!$('startup').hidden) $('msg').textContent = text(window.startupStatus || 'Loading the factory…')
    for (const [node, source] of staticCopy) {
      if (!node.isConnected) {
        staticCopy.delete(node)
        continue
      }
      node.nodeValue = ar ? source.replace(source.trim(), translate(source)) : source
    }
    for (const [el, values] of bindings) for (const [a, v] of values) set(el, v, a)
    for (const b of controls) {
      b.lang = ar ? 'en' : 'ar'
      b.dir = ar ? 'ltr' : 'rtl'
      b.lastChild!.nodeValue = ar ? 'English' : 'العربية'
      b.title = ar ? 'Switch to English' : 'التبديل إلى العربية'
    }
  }
  function init() {
    for (const host of document.querySelectorAll('.topright,dialog')) {
      const b = document.createElement('button')
      b.className = 'language'
      b.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M3 12h18"/></svg> العربية'
      b.onclick = () => {
        lang = lang === 'en' ? 'ar' : 'en'
        savePreference('language', lang)
        const url = new URL(location.href)
        if (url.searchParams.has('lang')) {
          url.searchParams.set('lang', lang)
          try {
            history.replaceState(history.state, '', url)
          } catch {}
        }
        render()
        document.dispatchEvent(new Event('recafco-language'))
      }
      controls.push(b)
      if (host.tagName === 'DIALOG') host.querySelector('.close')!.after(b)
      else host.prepend(b)
    }
    collect()
    render()
    $('msg').textContent = text('Loading the factory…')
  }
  function refresh() {
    collect()
    render()
  }
  function action(el: Element, icon: string, source: string) {
    el.innerHTML = icon + '<span></span>'
    for (const [element] of bindings) if (!element.isConnected) bindings.delete(element)
    set(el.lastElementChild!, source)
  }
  init()
  return {
    set,
    text,
    translate,
    refresh,
    action,
    source: (el: Element) => bindings.get(el)?.get('') ?? staticCopy.get(el.lastChild!) ?? el.textContent,
    get ar() {
      return lang === 'ar'
    },
  }
})()
