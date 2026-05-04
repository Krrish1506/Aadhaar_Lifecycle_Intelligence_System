import pandas as pd
import os

# ==============================================================================
# 👇 CONFIGURATION: PASTE YOUR FULL FILE PATHS HERE 👇
# ==============================================================================
# Tip: Right-click your file in VS Code or Explorer and select "Copy Path".
# IMPORTANT: Keep the 'r' before the quotes! e.g., r"C:\Users\Name\Downloads\file.csv"

FILES_TO_PROCESS = {
    "Enrolment": [
        # Replace these paths with YOUR actual file paths
        r"C:\Users\KRRISH\.vscode\codes\Hackathon\Aadhaar hackathon\data\raw\enrolment\api_data_aadhar_enrolment_0_500000.csv",
        r"C:\Users\KRRISH\.vscode\codes\Hackathon\Aadhaar hackathon\data\raw\enrolment\api_data_aadhar_enrolment_500000_1000000.csv",
        r"C:\Users\KRRISH\.vscode\codes\Hackathon\Aadhaar hackathon\data\raw\enrolment\api_data_aadhar_enrolment_1000000_1006029.csv",
    ],
    
    "Biometric": [
        r"C:\Users\KRRISH\.vscode\codes\Hackathon\Aadhaar hackathon\data\raw\biometric\api_data_aadhar_biometric_0_500000.csv",
        r"C:\Users\KRRISH\.vscode\codes\Hackathon\Aadhaar hackathon\data\raw\biometric\api_data_aadhar_biometric_500000_1000000.csv",
        r"C:\Users\KRRISH\.vscode\codes\Hackathon\Aadhaar hackathon\data\raw\biometric\api_data_aadhar_biometric_1000000_1500000.csv",
        r"C:\Users\KRRISH\.vscode\codes\Hackathon\Aadhaar hackathon\data\raw\biometric\api_data_aadhar_biometric_1500000_1861108.csv",
    ],
    
    "Demographic": [
        r"C:\Users\KRRISH\.vscode\codes\Hackathon\Aadhaar hackathon\data\raw\demographic\api_data_aadhar_demographic_0_500000.csv",
        r"C:\Users\KRRISH\.vscode\codes\Hackathon\Aadhaar hackathon\data\raw\demographic\api_data_aadhar_demographic_500000_1000000.csv",
        r"C:\Users\KRRISH\.vscode\codes\Hackathon\Aadhaar hackathon\data\raw\demographic\api_data_aadhar_demographic_1000000_1500000.csv",
        r"C:\Users\KRRISH\.vscode\codes\Hackathon\Aadhaar hackathon\data\raw\demographic\api_data_aadhar_demographic_1500000_2000000.csv",
        r"C:\Users\KRRISH\.vscode\codes\Hackathon\Aadhaar hackathon\data\raw\demographic\api_data_aadhar_demographic_2000000_2071700.csv",
    ]
}

# ==============================================================================
# 🚀 MAIN PROCESSING SCRIPT (DO NOT EDIT BELOW THIS LINE)
# ==============================================================================
class AadhaarDataBuilder:
    
    @staticmethod
    def process_files():
        print("🚀 Starting Data Build Process...\n")
        
        for category, file_paths in FILES_TO_PROCESS.items():
            print(f"Processing {category} ({len(file_paths)} files)...")
            
            dfs = []
            for path in file_paths:
                # 1. Check if file exists
                if not os.path.exists(path):
                    print(f"  ❌ ERROR: File not found at: {path}")
                    continue
                
                try:
                    # 2. Read CSV with correct Date Parsing
                    # 'dayfirst=True' fixes the DD-MM-YYYY issue
                    df = pd.read_csv(path, parse_dates=['date'], dayfirst=True)
                    dfs.append(df)
                    print(f"  - Loaded: {os.path.basename(path)}")
                except Exception as e:
                    print(f"  ❌ Error reading file: {e}")

            if dfs:
                # 3. Combine Data
                master_df = pd.concat(dfs, ignore_index=True)
                
                # 4. Clean Data (Sort and Fill NaNs)
                if 'date' in master_df.columns:
                    master_df = master_df.sort_values('date')
                
                master_df = master_df.fillna(0) # Fill any missing numeric values with 0
                
                # 5. Save to Current Directory
                output_filename = f"{category.lower()}_master_CLEAN.csv"
                master_df.to_csv(output_filename, index=False)
                
                print(f"  ✅ SAVED: {output_filename}")
                print(f"     Total Rows: {len(master_df)}")
                print(f"     Missing Dates: {master_df['date'].isnull().sum()} (Should be 0)")
            else:
                print(f"  ⚠️ No data found for {category}. Check your paths!")
            
            print("-" * 40)

        print("\n🎉 DONE! You can now find the '_CLEAN.csv' files in this folder.")

# Run the builder
if __name__ == "__main__":
    AadhaarDataBuilder.process_files()
