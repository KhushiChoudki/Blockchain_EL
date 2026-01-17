import fitz  # PyMuPDF

pdf_file = r'c:\Users\Khushi\Desktop\BlockchainEL\Network_defender_pome (4).pdf'

try:
    doc = fitz.open(pdf_file)
    print(f"Number of pages: {len(doc)}")
    # Extract first 500 characters of the first page to see encoding
    page = doc[0]
    text = page.get_text()
    print("--- TEXT PREVIEW START ---")
    print(text[:1000])
    print("--- TEXT PREVIEW END ---")
    
    # Check for specific non-ascii characters
    non_ascii = [char for char in text if ord(char) > 127]
    if non_ascii:
        print(f"Found {len(non_ascii)} non-ASCII characters.")
        print(f"Samples: {non_ascii[:20]}")
    else:
        print("No non-ASCII characters found in text extraction.")
        
    doc.close()
except Exception as e:
    print(f"Error reading PDF: {e}")
