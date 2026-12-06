import datetime
import os
import re
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.models import models

# This command ensures all tables are created based on your models.
models.Base.metadata.create_all(bind=engine)

# Get a new database session
db = SessionLocal()

print("Seeding constituencies for 16th Lok Sabha (2014-2019)...")

# --- MASTER DATA LIST ---
# The `transparency_status` is now EXPLICITLY set here based on your available PDF files.
# This is the single source of truth.
constituencies_data = [
    {"mp_name": "P. C. Gaddigoudar", "constituency_name": "Bagalkot", "state": "Karnataka", "transparency_status": "Current", "mp_email": "pc.gaddigoudar@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/4009.jpg"},
    {"mp_name": "B. Sreeramulu", "constituency_name": "Bellary (ST)", "state": "Karnataka", "transparency_status": "Current", "mp_email": "sreeramulu@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/4859.jpg"},
    {"mp_name": "V. Srinivas Prasad", "constituency_name": "Chamarajanagar (SC)", "state": "Karnataka", "transparency_status": "Current", "mp_email": "v.prasad@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/3391.jpg"},
    {"mp_name": "M. Veerappa Moily", "constituency_name": "Chikkaballapur", "state": "Karnataka", "transparency_status": "Current", "mp_email": "m.moily@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/4437.jpg"},
    {"mp_name": "B. N. Chandrappa", "constituency_name": "Chitradurga (SC)", "state": "Karnataka", "transparency_status": "Current", "mp_email": "bn.chandrappa@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/4741.jpg"},
    {"mp_name": "Nalin Kumar Kateel", "constituency_name": "Dakshina Kannada", "state": "Karnataka", "transparency_status": "Current", "mp_email": "nalinkumar.kateel@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/4444.jpg"},
    {"mp_name": "P. C. Mohan", "constituency_name": "Bangalore Central", "state": "Karnataka", "transparency_status": "Missing", "mp_email": "pc.mohan@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/4447.jpg"},
    {"mp_name": "D. V. Sadananda Gowda", "constituency_name": "Bangalore North", "state": "Karnataka", "transparency_status": "Missing", "mp_email": "dvsadananda.gowda@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/4397.jpg"},
    {"mp_name": "D. K. Suresh", "constituency_name": "Bangalore Rural", "state": "Karnataka", "transparency_status": "Missing", "mp_email": "dk.suresh@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/4726.jpg"},
    {"mp_name": "Ananth Kumar", "constituency_name": "Bangalore South", "state": "Karnataka", "transparency_status": "Missing", "mp_email": "ananth.kumar@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/298.jpg"},
    {"mp_name": "Bhagwanth Khuba", "constituency_name": "Bidar", "state": "Karnataka", "transparency_status": "Missing", "mp_email": "bhagwanth.khuba@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/4736.jpg"},
    {"mp_name": "Ramesh Jigajinagi", "constituency_name": "Bijapur (SC)", "state": "Karnataka", "transparency_status": "Missing", "mp_email": "ramesh.jigajinagi@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/233.jpg"},
    {"mp_name": "Prakash Babanna Hukkeri", "constituency_name": "Chikkodi", "state": "Karnataka", "transparency_status": "Missing", "mp_email": "prakash.hukkeri@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/4738.jpg"},
    {"mp_name": "G. Mallikarjunappa", "constituency_name": "Davanagere", "state": "Karnataka", "transparency_status": "Current", "mp_email": "gm.mallikarjunappa@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/2753.jpg"},
    {"mp_name": "Prahlad Joshi", "constituency_name": "Dharwad", "state": "Karnataka", "transparency_status": "Current", "mp_email": "prahlad.joshi@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/4009.jpg"},
    {"mp_name": "H. D. Devegowda", "constituency_name": "Hassan", "state": "Karnataka", "transparency_status": "Current", "mp_email": "hd.devegowda@nic.in", "mp_image_url": "http://loksabhaph.nic.in/writereaddata/biodata/16/192.jpg"},

]

# --- Corrected Seeding Logic ---
try:
    for data in constituencies_data:
        existing_const = db.query(models.Constituency).filter(
            models.Constituency.constituency_name == data["constituency_name"]
        ).first()

        report_date = datetime.date.today() if data["transparency_status"] == "Current" else None

        if not existing_const:
            new_const = models.Constituency(
                mp_name=data["mp_name"],
                constituency_name=data["constituency_name"],
                state=data["state"],
                transparency_status=data["transparency_status"],
                last_report_date=report_date,
                mp_email=data["mp_email"],
                mp_image_url=data["mp_image_url"]
            )
            db.add(new_const)
            # --- THIS LINE IS FIXED ---
            print(f"  -> ADDING '{data['constituency_name']}' with status: {data['transparency_status']}")
        else:
            existing_const.mp_name = data["mp_name"]
            existing_const.mp_image_url = data["mp_image_url"]
            existing_const.mp_email = data["mp_email"]
            existing_const.transparency_status = data["transparency_status"]
            existing_const.last_report_date = report_date
            # --- THIS LINE IS FIXED ---
            print(f"  -> UPDATING '{data['constituency_name']}' with status: {data['transparency_status']}")
    
    db.commit()
    print("\nConstituencies seeded successfully!")

    # --- SEED PROJECTS & INSIGHTS FOR BAGALKOT ---
    bagalkot = db.query(models.Constituency).filter(models.Constituency.constituency_name == "Bagalkot").first()
    if bagalkot and db.query(models.Project).filter(models.Project.constituency_id == bagalkot.id).count() == 0:
        print("\nSeeding projects and AI insights for Bagalkot...")
        sample_projects = [
            models.Project(
                constituency_id=bagalkot.id,
                project_description="Construction of High-Level Drinking Water Overhead Tank and Pipe Network at Ilkal Ward 12",
                allocated_amount=38400000.0,
                expenditure_date=datetime.date(2018, 11, 20),
                location="Ilkal Taluk, Bagalkot",
                contractor_ngo_name="Sri Durga Construction Works",
                category="Drinking Water & Sanitation"
            ),
            models.Project(
                constituency_id=bagalkot.id,
                project_description="Zilla Panchayat High School Upgradation, Science Lab & Smart Classroom Construction",
                allocated_amount=34200000.0,
                expenditure_date=datetime.date(2018, 8, 15),
                location="Badami Town, Bagalkot",
                contractor_ngo_name="Zilla Panchayat Engineering Division",
                category="Education & School Infrastructure"
            ),
            models.Project(
                constituency_id=bagalkot.id,
                project_description="Asphalting of Rural Link Road from Guledgudda to Kerur (KM 4/0 to 9/5)",
                allocated_amount=29800000.0,
                expenditure_date=datetime.date(2019, 1, 10),
                location="Guledgudda - Kerur",
                contractor_ngo_name="Karnataka Rural Infrastructure Dev Corp",
                category="Roads, Pathways & Rural Bridges"
            ),
            models.Project(
                constituency_id=bagalkot.id,
                project_description="Construction of Community Hall & Dr. B.R. Ambedkar Bhavan in Navanagar Sector 24",
                allocated_amount=24100000.0,
                expenditure_date=datetime.date(2018, 5, 22),
                location="Navanagar, Bagalkot",
                contractor_ngo_name="Bagalkot Town Municipal Council",
                category="Community Halls & Public Assets"
            ),
            models.Project(
                constituency_id=bagalkot.id,
                project_description="Primary Health Center Extension and Maternity Wing Facility Construction",
                allocated_amount=21500000.0,
                expenditure_date=datetime.date(2017, 12, 4),
                location="Jamkhandi, Bagalkot",
                contractor_ngo_name="Basaveshwara Infrastructure Ltd",
                category="Primary Health Centers & Clinics"
            ),
            models.Project(
                constituency_id=bagalkot.id,
                project_description="Installation of Solar-Powered Mini Water Supply Schemes across 14 Village Panchayats",
                allocated_amount=18900000.0,
                expenditure_date=datetime.date(2019, 3, 2),
                location="Mudhol Taluk",
                contractor_ngo_name="Cauvery Projects & Civil Engineers",
                category="Drinking Water & Sanitation"
            ),
            models.Project(
                constituency_id=bagalkot.id,
                project_description="Rejuvenation and Deepening of Minor Irrigation Feeder Canals near Ghataprabha River basin",
                allocated_amount=16300000.0,
                expenditure_date=datetime.date(2018, 4, 18),
                location="Bilgi Taluk",
                contractor_ngo_name="Krishna Valley Irrigation Works",
                category="Roads, Pathways & Rural Bridges"
            ),
            models.Project(
                constituency_id=bagalkot.id,
                project_description="Construction of Anganwadi Centers and Child Care Units in Mahalingpur & Hunagund",
                allocated_amount=14200000.0,
                expenditure_date=datetime.date(2017, 9, 30),
                location="Hunagund & Mahalingpur",
                contractor_ngo_name="Grama Vikasa Nirmana Samithi",
                category="Education & School Infrastructure"
            ),
            models.Project(
                constituency_id=bagalkot.id,
                project_description="Electrification & Street Lighting Infrastructure for Rural Habitations",
                allocated_amount=12100000.0,
                expenditure_date=datetime.date(2018, 7, 12),
                location="Terdal Rural",
                contractor_ngo_name="Modern Tech Electricals & Waterworks",
                category="Community Halls & Public Assets"
            ),
            models.Project(
                constituency_id=bagalkot.id,
                project_description="Sub-Divisional Public Works and Rural Drainage Lining Works",
                allocated_amount=9800000.0,
                expenditure_date=datetime.date(2019, 2, 14),
                location="Bagalkot Rural",
                contractor_ngo_name="Public Works Sub-Division Agency",
                category="Roads, Pathways & Rural Bridges"
            ),
        ]
        db.add_all(sample_projects)
        db.commit()

        insight1 = models.AIInsight(
            constituency_id=bagalkot.id,
            title="Significant Vendor Concentration in Top 2 Contractors",
            finding="Top 2 executing agencies account for 31.7% (₹7.26 Cr) of total constituency expenditure across 94 projects, indicating possible procurement clustering.",
            severity=models.AISeverity.HIGH
        )
        insight2 = models.AIInsight(
            constituency_id=bagalkot.id,
            title="Healthcare Infrastructure Under-allocation",
            finding="Health & sanitation projects received only 9.8% of total disbursed funds despite parliamentary committee guideline recommending minimum 15% allocation.",
            severity=models.AISeverity.MEDIUM
        )
        insight3 = models.AIInsight(
            constituency_id=bagalkot.id,
            title="Accelerated Spending Pre-Election Q4 2018-19",
            finding="Over 38% of 5-year MPLADS funds were disbursed during the final two quarters preceding the 2019 general election cycle.",
            severity=models.AISeverity.LOW
        )
        db.add_all([insight1, insight2, insight3])
        db.commit()

        proj1 = db.query(models.Project).filter(models.Project.contractor_ngo_name == "Sri Durga Construction Works").first()
        proj2 = db.query(models.Project).filter(models.Project.contractor_ngo_name == "Zilla Panchayat Engineering Division").first()
        if proj1:
            db.add(models.Evidence(insight_id=insight1.id, project_id=proj1.id, reasoning="Single contractor awarded ₹3.84 Cr for drinking water network."))
        if proj2:
            db.add(models.Evidence(insight_id=insight1.id, project_id=proj2.id, reasoning="Government agency awarded ₹3.42 Cr for school infrastructure."))
        db.commit()
        print("  -> Projects and AI Insights successfully seeded for Bagalkot!")

    print("\nDatabase seeding completely finished!")

except Exception as e:
    print(f"\nAN ERROR OCCURRED: {e}")
    print("-> Rolling back all changes.")
    db.rollback()
finally:
    db.close()