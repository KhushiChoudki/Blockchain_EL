import fitz  # PyMuPDF
from docx import Document
from docx.shared import Pt
import os

pdf_file = r'c:\Users\Khushi\Desktop\BlockchainEL\Network_defender_pome (4).pdf'
docx_file = r'c:\Users\Khushi\Desktop\BlockchainEL\Network_defender_pome_fixed.docx'

def convert_pdf_to_docx_safe(pdf_path, docx_path):
    # Open the PDF
    pdf_doc = fitz.open(pdf_path)
    # Create a new Word Document
    word_doc = Document()
    
    for page in pdf_doc:
        # Get blocks of text
        blocks = page.get_text("blocks")
        # Sort blocks by vertical then horizontal position
        blocks.sort(key=lambda b: (b[1], b[0]))
        
        for b in blocks:
            text = b[4].strip()
            if text:
                # Replace common problematic characters if needed, 
                # but python-docx handles utf-8 well.
                p = word_doc.add_paragraph(text)
                # Set a basic font that supports wide unicode range
                for run in p.runs:
                    run.font.name = 'Arial'
        
        # Add a page break after each PDF page
        word_doc.add_page_break()

    # Save the document
    word_doc.save(docx_path)
    pdf_doc.close()
    print(f"Successfully converted {pdf_path} to {docx_path} with unicode preservation.")

if __name__ == "__main__":
    try:
        convert_pdf_to_docx_safe(pdf_file, docx_file)
    except Exception as e:
        print(f"Error during conversion: {e}")
