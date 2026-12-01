#!/usr/bin/env python3
import os
import sys
import argparse
import datetime

try:
    import docx
    from docx.shared import Inches, Pt, RGBColor
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.oxml import OxmlElement
    from docx.oxml.ns import qn
except ImportError:
    print("\n❌ المكتبة الهندسية مفقودة! قم بتشغيل: pip install python-docx\n")
    sys.exit(1)

# === الطبقة 1: نظام التلوين والهوية الديناميكية ===
THEMES = {
    "CONTRACT": {"primary": RGBColor(26, 54, 93), "secondary": RGBColor(43, 108, 176), "hex": "1A365D"},    # كحلي رسمي
    "CLAIM": {"primary": RGBColor(155, 44, 44), "secondary": RGBColor(224, 86, 86), "hex": "9B2C2C"},       # أحمر حذر للمطالبات
    "SPEC": {"primary": RGBColor(45, 55, 72), "secondary": RGBColor(74, 85, 104), "hex": "2D3748"}          # رمادي صناعي للمواصفات
}

CRITICAL_KEYWORDS = ["غرامة", "تأخير", "مخالفة", "تعويض", "فسخ", "المالك", "تأجير", "شروط جزائية", "Penalty", "Delay", "Termination"]

def set_cell_background(cell, fill_hex):
    """تلوين الخلايا أو الترويسات برمجياً"""
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill_hex)
    tcPr.append(shd)

# === الطبقة 2: الرادار الذاتي لفحص المحتوى وفهم نوعه ===
def analyze_content_type(text):
    text_lower = text.lower()
    if any(k in text_lower for k in ["عقد", "اتفاقية", "contract", "agreement"]):
        return "CONTRACT"
    elif any(k in text_lower for k in ["مطالبة", "تمديد", "claim", "eot"]):
        return "CLAIM"
    else:
        return "SPEC"

# === الطبقة 3: ماكينة الإنتاج والتغليف الخارجي والداخلي ===
def build_creative_package(raw_text, custom_title=None, output_path="autonomous_output.docx"):
    doc = docx.Document()
    
    # ضبط الهوامش الفاخرة للطباعة
    for section in doc.sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)

    # تحليل نوع المنتج لتحديد الهوية البصرية تلقائياً
    content_type = analyze_content_type(raw_text)
    theme = THEMES[content_type]
    
    # توليد العنوان الذاتي إذا لم يرسله المستخدم
    final_title = custom_title if custom_title else f"وثيقة {content_type} نموذجية مغلّفة آلياً"

    # --- بناء صفحة الغلاف الإبداعية (Cover Page) ---
    for _ in range(4): doc.add_paragraph()
    
    # شارة المنظومة العلوية
    badge_p = doc.add_paragraph()
    badge_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    badge_run = badge_p.add_run(f" ❖ [ نظام التشغيل الذاتي والذكاء الهندسي المدمج ] ❖ ")
    badge_run.font.name = 'Tajawal'
    badge_run.font.size = Pt(9.5)
    badge_run.font.color.rgb = theme["secondary"]
    badge_run.font.bold = True
    
    doc.add_paragraph()
    
    # العنوان الرئيسي الكبير
    title_p = doc.add_paragraph()
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_run = title_p.add_run(final_title)
    title_run.font.name = 'Tajawal'
    title_run.font.size = Pt(26)
    title_run.font.bold = True
    title_run.font.color.rgb = theme["primary"]
    
    # خط فاصل ملون بلون النمط
    divider_table = doc.add_table(rows=1, cols=1)
    divider_table.alignment = docx.enum.table.WD_TABLE_ALIGNMENT.CENTER
    cell = divider_table.cell(0, 0)
    set_cell_background(cell, theme["hex"])
    cell.width = Inches(4)
    
    for _ in range(8): doc.add_paragraph()
    
    # التوقيع الرقمي للمصنع في أسفل الغلاف
    meta_p = doc.add_paragraph()
    meta_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    meta_run = meta_p.add_run(
        f"المُنتِج: مصنع الأعمال الرقمية المؤتمت بالكامل (Autonomous Core)\n"
        f"حالة الوثيقة الفنية: مُهندسة ومفحوصة رادارياً بنجاح ✔\n"
        f"تاريخ التغليف الزمني: {datetime.date.today().strftime('%Y-%m-%d')}"
    )
    meta_run.font.name = 'Tajawal'
    meta_run.font.size = Pt(10)
    meta_run.font.italic = True
    meta_run.font.color.rgb = RGBColor(113, 128, 150)
    
    doc.add_page_break()
    
    # --- الترويسة والتذييل الداخلي ---
    header = doc.sections[0].header
    hp = header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.LEFT
    hrun = hp.add_run(f"📁 تصنيف المنظومة: {content_type} | كود التغليف الإبداعي 2026")
    hrun.font.size = Pt(8.5)
    hrun.font.color.rgb = RGBColor(160, 174, 192)
    
    footer = doc.sections[0].footer
    fp = footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    frun = fp.add_run("⚠️ مستند رقمي محمي - تم التوليد والتنسيق ديناميكياً بواسطة عقل النواة")
    frun.font.size = Pt(8.5)
    frun.font.color.rgb = RGBColor(160, 174, 192)

    # --- معالجة وحشو النص مع تفعيل الرادار الذكي لاكتشاف المخاطر ---
    lines = raw_text.split('\n')
    for line in lines:
        if not line.strip(): continue
        
        p = doc.add_paragraph()
        
        # تنسيق العناوين التلقائي
        if line.strip().startswith("##"):
            clean_title = line.replace("##", "").strip()
            run = p.add_run(clean_title)
            run.font.name = 'Tajawal'
            run.font.size = Pt(16)
            run.font.bold = True
            run.font.color.rgb = theme["secondary"]
            p.paragraph_format.space_before = Pt(14)
            p.paragraph_format.space_after = Pt(6)
        else:
            # الرادار الذكي: فحص الكلمات الحساسة داخل السطر وتظليلها
            words = line.strip().split(" ")
            for word in words:
                run = p.add_run(word + " ")
                run.font.name = 'Tajawal'
                run.font.size = Pt(11.5)
                
                # إذا كانت الكلمة تمثل خطورة أو بنداً حساساً، يغير كودها للون تنبيهي فوراً!
                if any(crit in word for crit in CRITICAL_KEYWORDS):
                    run.font.bold = True
                    run.font.color.rgb = RGBColor(214, 90, 90) # تلوين ذكي للكلمة الحرجة باللون الأحمر
                    
            p.paragraph_format.line_spacing = 1.35
            p.paragraph_format.space_after = Pt(6)
            
    doc.save(output_path)
    print(f"\n🚀 [النوة الذكية]: اكتملت الأتمتة! نوع الوثيقة المكتشف: ({content_type})")
    print(f"📦 [التغليف النهائي]: تم حفظ العبوة الرقمية الفاخرة في المسار -> {output_path}\n")

def main():
    parser = argparse.ArgumentParser(description="العقل المدبر للتغليف والفحص الهندسي المستقل")
    parser.add_argument("-i", "--input", required=True, help="الملف النصي الخام المراد فحصه وتغليفه")
    parser.add_argument("-t", "--title", help="عنوان الغلاف (اختياري - سيكتشفه النظام إن لم يوضع)")
    parser.add_argument("-o", "--output", default="Packaged_Autonomous_Product.docx", help="اسم ملف الورد الفاخر الناتج")
    
    args = parser.parse_args()
    
    if not os.path.exists(args.input):
        print(f"❌ خطأ: ملف المدخلات '{args.input}' غير موجود في النظام.")
        sys.exit(1)
        
    with open(args.input, "r", encoding="utf-8") as f:
        content = f.read()
        
    build_creative_package(content, args.title, args.output)

if __name__ == "__main__":
    main()
