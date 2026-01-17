from pdf2docx import Converter

pdf_file = r'c:\Users\Khushi\Desktop\BlockchainEL\Network_defender_pome (4).pdf'
docx_file = r'c:\Users\Khushi\Desktop\BlockchainEL\Network_defender_pome_4.docx'

# convert pdf to docx
cv = Converter(pdf_file)
cv.convert(docx_file, start=0, end=None)
cv.close()

print(f"Successfully converted {pdf_file} to {docx_file}")
