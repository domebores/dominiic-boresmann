import React, { useState } from "react";
// @ts-ignore
import jsPDF from "jspdf";
// @ts-ignore
import html2canvas from "html2canvas";
// @ts-ignore
import candidatePhoto from "./assets/images/candidate_passport_photo_1779983610222.png";
import { 
  Download, 
  Printer, 
  RefreshCw, 
  FileText, 
  AlertCircle, 
  Calendar, 
  ChevronRight, 
  Mail, 
  User, 
  Lock, 
  ShieldCheck, 
  Home, 
  ExternalLink,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  Menu,
  X
} from "lucide-react";

// Types
interface CandidateScorecard {
  registrationNumber: string;
  rollNumber: string;
  candidateName: string;
  fatherName: string;
  dobString: string;
  rrbZone: string;
  postCategory: string;
  community: string;
  exsm: string;
  pwbd: string;
  cbtDate: string;
  venueShift: string;
  totalQuestions: number;
  questionsIgnored: number;
  totalValidQuestions: number;
  questionsAttempted: number;
  correctAnswers: number;
  wrongAnswers: number;
  rawMarks: string;
  prorated120: string;
  prorated100: string;
  shortlistedTST: "Yes" | "No";
  shortlistedNextStage?: string;
}

export default function App() {
  // Navigation & Page State
  const [activeTab, setActiveTab] = useState<"home" | "scorecard" | "notice" | "helpdesk">("scorecard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  // Form State
  const [registrationNumber, setRegistrationNumber] = useState("62412942814");
  const [dob, setDob] = useState("2005-11-06");
  const [captchaInput, setCaptchaInput] = useState("AB34X");
  const [captchaCode, setCaptchaCode] = useState("AB34X");
  const [formErrors, setFormErrors] = useState<{
    reg?: string;
    dob?: string;
    captcha?: string;
  }>({});

  // Help Desk Query Form State
  const [helpEmail, setHelpEmail] = useState("");
  const [helpRegNo, setHelpRegNo] = useState("");
  const [helpCategory, setHelpCategory] = useState("Discrepancy in Scorecard Details");
  const [helpMessage, setHelpMessage] = useState("");
  const [helpStatus, setHelpStatus] = useState<"idle" | "success" | "error">("idle");

  // Output Scorecard State
  const [showResult, setShowResult] = useState(true);
  const [scorecardData, setScorecardData] = useState<CandidateScorecard | null>({
    registrationNumber: "Q62412942814",
    rollNumber: "246244240414812",
    candidateName: "Yadav Aditya Indreshkumar",
    fatherName: "Yadav Indreshkumar",
    dobString: "06-11-2005",
    rrbZone: "MUMBAI",
    postCategory: "NTPC Under Graduate Posts (CEN 06/2024)",
    community: "OBC-NCL",
    exsm: "No",
    pwbd: "No",
    cbtDate: "20th Dec 2025",
    venueShift: "41682 / Shift 1",
    totalQuestions: 120,
    questionsIgnored: 7,
    totalValidQuestions: 113,
    questionsAttempted: 98,
    correctAnswers: 96,
    wrongAnswers: 4,
    rawMarks: "92.66667",
    prorated120: "96.84956",
    prorated100: "80.70730",
    shortlistedTST: "Yes",
    shortlistedNextStage: "YES"
  });
  const [resultSubTab, setResultSubTab] = useState<"details" | "response" | "scorecard">("scorecard");

  // Pool of dummy candidate names for generating highly realistic results
  const dummyNames = [
    { name: "Rajesh Kumar Sharma", father: "Mahesh Chandra Sharma" },
    { name: "Amit Singh Yadav", father: "Ram Avtar Yadav" },
    { name: "Priya Nair", father: "K. G. Nair" },
    { name: "Vikram Reddy", father: "V. Ranga Reddy" },
    { name: "Sandeep Ganguly", father: "Pranab Kumar Ganguly" },
    { name: "Meenakshi Sundaram", father: "P. Sundaram" },
    { name: "Manpreet Singh", father: "Harbhajan Singh" },
    { name: "Anjali Gupta", father: "Suresh Chand Gupta" },
    { name: "Deepak Verma", father: "Shree Prakash Verma" },
    { name: "Arjun Gowda", father: "Mallesh Gowda" }
  ];

  const rrbZones = [
    "RRB Ahmedabad", "RRB Ajmer", "RRB Allahabad", "RRB Bangalore", "RRB Bhopal", 
    "RRB Bhubaneswar", "RRB Bilaspur", "RRB Chandigarh", "RRB Chennai", "RRB Gorakhpur", 
    "RRB Guwahati", "RRB Jammu", "RRB Kolkata", "RRB Malda", "RRB Mumbai", "RRB Muzaffarpur", 
    "RRB Patna", "RRB Ranchi", "RRB Secunderabad", "RRB Siliguri", "RRB Trivandrum"
  ];

  const captchaPool = ["AB34X", "XY78Z", "CD91W", "EF52Q", "MN43R", "KP88D", "RJ41L", "SP92Y"];

  const handleRefreshCaptcha = () => {
    const currentIndex = captchaPool.indexOf(captchaCode);
    const nextIndex = (currentIndex + 1) % captchaPool.length;
    setCaptchaCode(captchaPool[nextIndex]);
    setCaptchaInput("");
  };

  const handleResetForm = () => {
    setRegistrationNumber("");
    setDob("");
    setCaptchaInput("");
    setFormErrors({});
    setShowResult(false);
    setScorecardData(null);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { reg?: string; dob?: string; captcha?: string } = {};

    const cleanReg = registrationNumber.trim().toUpperCase();

    // Validate inputs
    if (!cleanReg) {
      errors.reg = "Registration Number is required.";
    } else if (!/^[A-Z0-9]+$/.test(cleanReg)) {
      errors.reg = "Registration Number must contain alphanumeric characters only.";
    } else if (cleanReg.length < 8 || cleanReg.length > 16) {
      errors.reg = "Registration Number should be between 8 and 16 characters.";
    }

    if (!dob) {
      errors.dob = "Date of Birth is required.";
    }

    if (!captchaInput.trim()) {
      errors.captcha = "Captcha cannot be blank.";
    } else if (captchaInput.trim().toUpperCase() !== captchaCode) {
      errors.captcha = "Invalid Captcha entered. Please try again.";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    // Clear previous errors
    setFormErrors({});

    const [year, month, day] = dob.split("-");
    const dobString = `${day}-${month}-${year}`;

    let generatedScorecard: CandidateScorecard;

    // Check if looking up the sample candidate matching Yadav Aditya Indreshkumar
    if (cleanReg === "62412948816" || cleanReg === "Q62412948816" || cleanReg.includes("12948816")) {
      generatedScorecard = {
        registrationNumber: "Q62412948816",
        rollNumber: "246244240414812",
        candidateName: "Yadav Aditya Indreshkumar",
        fatherName: "Yadav Indreshkumar",
        dobString: "06-11-2005",
        rrbZone: "MUMBAI",
        postCategory: "NTPC Under Graduate Posts (CEN 06/2024)",
        community: "OBC-NCL",
        exsm: "No",
        pwbd: "No",
        cbtDate: "20th Dec 2025",
        venueShift: "41682 / Shift 1",
        totalQuestions: 120,
        questionsIgnored: 7,
        totalValidQuestions: 113,
        questionsAttempted: 98,
        correctAnswers: 96,
        wrongAnswers: 4,
        rawMarks: "92.66667",
        prorated120: "96.84956",
        prorated100: "80.70730",
        shortlistedTST: "Yes",
        shortlistedNextStage: "YES"
      };
    } else {
      // General deterministic generator for other registration numbers so other lookups look real
      const regNumHash = cleanReg.split("").reduce((acc, char) => acc + (isNaN(parseInt(char, 10)) ? char.charCodeAt(0) : parseInt(char, 10)), 0);
      const nameIndex = regNumHash % dummyNames.length;
      const selectedCandidate = dummyNames[nameIndex];
      
      const zoneIndex = (regNumHash + 3) % rrbZones.length;
      const selectedZone = rrbZones[zoneIndex].replace("RRB ", "").toUpperCase();

      const questionsIgnored = (regNumHash % 6); // 0 to 5 ignored questions
      const totalValidQuestions = 120 - questionsIgnored;

      const attemptsHash = (regNumHash * 7) % 31; // 85 to 115 attempts
      const questionsAttempted = Math.min(85 + attemptsHash, totalValidQuestions); 
      
      const correctHash = (regNumHash * 13) % (questionsAttempted - 30); // ensure good score
      const correctAnswers = Math.min(65 + correctHash, questionsAttempted);
      const wrongAnswers = questionsAttempted - correctAnswers;
      
      const calculatedRawMarks = correctAnswers - (wrongAnswers / 3);
      const rawMarks = calculatedRawMarks.toFixed(5);
      const prorated120 = ((calculatedRawMarks / totalValidQuestions) * 120).toFixed(5);
      const prorated100 = ((calculatedRawMarks / totalValidQuestions) * 100).toFixed(5);

      const shortlistedTST = parseFloat(prorated100) >= 70.0 ? "Yes" : "No";

      generatedScorecard = {
        registrationNumber: cleanReg,
        rollNumber: `24${regNumHash + 10}00${cleanReg.slice(-4)}`,
        candidateName: selectedCandidate.name,
        fatherName: selectedCandidate.father,
        dobString: dobString,
        rrbZone: selectedZone,
        postCategory: "NTPC Graduate & Under Graduate Posts (CEN 06/2024)",
        community: regNumHash % 4 === 0 ? "OBC-NCL" : regNumHash % 4 === 1 ? "SC" : regNumHash % 4 === 2 ? "ST" : "UR (General)",
        exsm: "No",
        pwbd: "No",
        cbtDate: "20th Dec 2025",
        venueShift: `${41100 + (regNumHash % 900)} / Shift 1`,
        totalQuestions: 120,
        questionsIgnored,
        totalValidQuestions,
        questionsAttempted,
        correctAnswers,
        wrongAnswers,
        rawMarks,
        prorated120,
        prorated100,
        shortlistedTST,
        shortlistedNextStage: shortlistedTST === "Yes" ? "YES" : "NO"
      };
    }

    setScorecardData(generatedScorecard);
    setShowResult(true);
  };

  const handleHelpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!helpEmail || !helpMessage) {
      setHelpStatus("error");
      return;
    }
    setHelpStatus("success");
    // clear message after simulation
    setTimeout(() => {
      setHelpEmail("");
      setHelpRegNo("");
      setHelpMessage("");
      setHelpStatus("idle");
    }, 5000);
  };

  const handlePrint = () => {
    window.print();
  };

  const downloadScorecardPDF = async () => {
    if (!scorecardData) return;
    setIsDownloadingPdf(true);
    try {
      // Create a temporary container styled as A4 pages
      const container = document.createElement("div");
      container.style.position = "absolute";
      container.style.left = "-9999px";
      container.style.top = "-9999px";
      container.style.width = "794px"; // A4 width at 96 DPI
      container.style.backgroundColor = "#ffffff";
      container.style.color = "#1e293b";
      container.style.fontFamily = "Inter, system-ui, -apple-system, sans-serif";

      // PAGE 1 HTML
      const page1 = document.createElement("div");
      page1.style.width = "794px";
      page1.style.height = "1123px"; // A4 height at 96 DPI
      page1.style.padding = "45px";
      page1.style.boxSizing = "border-box";
      page1.style.backgroundColor = "#ffffff";
      page1.style.position = "relative";
      page1.style.display = "flex";
      page1.style.flexDirection = "column";
      page1.style.justifyContent = "space-between";

      page1.innerHTML = `
        <div>
          <!-- Browser Print Header style -->
          <div style="display: flex; justify-content: space-between; font-size: 11px; color: #555555; font-family: monospace; border-bottom: 1px solid #eeeeee; padding-bottom: 6px; margin-bottom: 40px;">
            <span>5/29/26, 08:19 AM</span>
            <span>RRP NTPC Under Graduate 2025</span>
          </div>

          <!-- Note box -->
          <div style="border: 1px solid #ffeeba; border-left: 5px solid #ff6600; background-color: #fffbf0; padding: 20px; border-radius: 4px; text-align: center; margin-bottom: 50px; box-shadow: 0 1px 2px rgba(0,0,0,0.05); line-height: 1.5;">
            <p style="color: #dc2626; font-size: 13px; font-weight: 800; margin: 0 0 10px 0; text-transform: uppercase; font-family: sans-serif; letter-spacing: 0.3px;">
              NOTE : THIS INTIMATION DOES NOT PERMIT YOU TO APPEAR IN THE EXAMINATION. THIS IS JUST TO INFORM YOU ABOUT YOUR EXAM DATE AND CITY AND ENABLE YOU TO MAKE TRAVEL ARRANGEMENTS.
            </p>
            <p style="color: #003580; font-size: 13px; font-weight: 700; margin: 0; font-family: sans-serif;">
              नोट : यह सूचना परीक्षा में बैठने के लिए अनुमति नहीं है। यह केवल आपको परीक्षा शहर एवं दिनांक की जानकारी देने और यात्रा व्यवस्था के लिए है।
            </p>
          </div>

          <!-- Fake Blue Tab bar matching Page 1 screenshot -->
          <div style="display: flex; border-bottom: 2px solid #003580; margin-bottom: 50px; font-family: sans-serif;">
            <div style="flex: 1; text-align: center; padding: 12px 5px; font-size: 11px; font-weight: bold; color: #555555; border-right: 1px solid #dddddd; border-left: 1px solid #dddddd; border-top: 1px solid #dddddd; background-color: #f8fafc;">Candidate details</div>
            <div style="flex: 1; text-align: center; padding: 12px 5px; font-size: 11px; font-weight: bold; color: #555555; border-right: 1px solid #dddddd; border-top: 1px solid #dddddd; background-color: #f8fafc;">Candidate Response</div>
            <div style="flex: 1; text-align: center; padding: 12px 5px; font-size: 11px; font-weight: bold; color: #003580; background-color: #ffffff; border-top: 3px solid #003580; margin-top: -3px; border-right: 1px solid #dddddd; border-left: 1px solid #dddddd;">Score Card</div>
            <div style="flex: 1; text-align: center; padding: 12px 5px; font-size: 11px; font-weight: bold; color: #555555; border-right: 1px solid #dddddd; border-top: 1px solid #dddddd; background-color: #f8fafc;">Candidate Response</div>
          </div>

          <!-- Tab display header -->
          <div style="font-size: 18px; font-weight: 800; color: #003580; margin-left: 5px; font-family: sans-serif; margin-bottom: 20px;">
            Score Card
          </div>
        </div>

        <!-- Browser Print Footer style -->
        <div style="display: flex; justify-content: space-between; font-size: 11px; color: #555555; font-family: monospace; border-top: 1px solid #eeeeee; padding-top: 6px;">
          <span style="word-break: break-all; max-width: 500px;">file:///C:/Users/ZEB/Downloads/RRB NTPC Under Graduate 2025 cbt 2.html</span>
          <span>1/2</span>
        </div>
      `;

      // PAGE 2 HTML
      const page2 = document.createElement("div");
      page2.style.width = "794px";
      page2.style.height = "1123px"; // A4 height at 96 DPI
      page2.style.padding = "45px";
      page2.style.boxSizing = "border-box";
      page2.style.backgroundColor = "#ffffff";
      page2.style.position = "relative";
      page2.style.display = "flex";
      page2.style.flexDirection = "column";
      page2.style.justifyContent = "space-between";

      page2.innerHTML = `
        <div>
          <!-- Browser Print Header style -->
          <div style="display: flex; justify-content: space-between; font-size: 11px; color: #555555; font-family: monospace; border-bottom: 1px solid #eeeeee; padding-bottom: 6px; margin-bottom: 25px;">
            <span>5/28/26, 08:19 AM</span>
            <span>RRB NTPC Under Graduate 2025</span>
          </div>

          <!-- Document Content -->
          <div style="text-align: center; margin-bottom: 25px;">
            <h1 style="font-size: 17px; font-weight: bold; color: #000000; margin: 0; font-family: sans-serif;">
              Score Card Details of CBT- II
            </h1>
          </div>

          <!-- Photo Container exactly as uploaded screenshot in Page 2 -->
          <div style="border: 1px solid #d1d5db; border-bottom: none; padding: 16px; background-color: #ffffff; display: flex; align-items: center; justify-content: flex-start; height: 150px; box-sizing: border-box; width: 100%;">
            <div style="width: 95px; height: 118px; border: 1px solid #000000; padding: 2px; box-sizing: border-box; background-color: #ffffff;">
              <img src="${candidatePhoto}" alt="Candidate Photo" style="width: 100%; height: 100%; object-fit: cover;" />
            </div>
          </div>

          <!-- Score Card Table matching Page 2 exactly -->
          <div style="border: 1px solid #d1d5db; overflow: hidden; background-color: #ffffff; margin-bottom: 20px; width: 100%;">
            <table style="width: 100%; border-collapse: collapse; font-size: 12.5px; font-family: sans-serif; text-align: left;">
              <tbody>
                <tr style="border-bottom: 1px solid #d1d5db;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db; width: 50%;">Applied RRB</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; text-transform: uppercase;">MUMBAI</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db; background-color: #ffffff;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Registration Number</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">Q62412942814</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Roll Number</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">246244240414812</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db; background-color: #ffffff;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Name of the Candidate</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; text-transform: uppercase;">Yadav Aditya Indreshkumar</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Date of Birth</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">06-11-2005</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db; background-color: #ffffff;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Community</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000;">OBC-NCL</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">ExSM</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000;">No</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db; background-color: #ffffff;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">PwBD</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000;">No</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Date of CBT</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">20th Dec 2025</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db; background-color: #ffffff;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Venue Code / Shift</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">41682 / Shift 1</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Total No. of Questions in the Paper</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">120</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db; background-color: #ffffff;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">No. of Question cancelled/Ignored</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">7</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Total No. Of Valid Questions</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">113</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db; background-color: #ffffff;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Total No. of Questions Attempted</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">98</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">No. of Question answered correctly</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">96</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db; background-color: #ffffff;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">No. of Question answered incorrectly</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">4</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Raw Marks (Marks Out of Total Valid Questions)</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">92.66667</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db; background-color: #ffffff;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Pro-rated Raw Marks out of 120</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">96.84956</td>
                </tr>
                <tr style="border-bottom: 1px solid #d1d5db;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Pro-rated Raw Marks out of 100 (Percentage)</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000; font-family: monospace;">80.70730</td>
                </tr>
                <tr style="background-color: #ffffff;">
                  <td style="padding: 5.5px 14px; font-weight: 500; color: #374151; border-right: 1px solid #d1d5db;">Whether shortlisted for TST (Yes/No)</td>
                  <td style="padding: 5.5px 14px; font-weight: bold; color: #000000;">Yes</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Disclaimer Note -->
          <p style="font-size: 11px; font-weight: bold; font-family: sans-serif; line-height: 1.4; color: #000000; margin: 0 0 40px 0; max-width: 100%;">
            Note: If you have attempted the question(s) that have been ignored, it would not be considered during evaluation and will not be shown in the attempted questions count.
          </p>

          <!-- Footer pending and version info block -->
          <div style="display: flex; justify-content: space-between; font-size: 11px; font-weight: bold; font-family: sans-serif; color: #000000; margin-bottom: 10px;">
            <span>Pending</span>
            <span>Version 15.03.01</span>
          </div>
        </div>

        <!-- Browser Print Footer style -->
        <div style="display: flex; justify-content: space-between; font-size: 11px; color: #555555; font-family: monospace; border-top: 1px solid #eeeeee; padding-top: 6px;">
          <span style="word-break: break-all; max-width: 500px;">file:///C:/Users/ZEB/Downloads/RRB NTPC Under Graduate 2025 cbt 2.html</span>
          <span>2/2</span>
        </div>
      `;

      container.appendChild(page1);
      container.appendChild(page2);
      document.body.appendChild(container);

      // Render Page 1 to Canvas
      const canvas1 = await html2canvas(page1, {
        scale: 2, // high quality
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff"
      });

      // Render Page 2 to Canvas
      const canvas2 = await html2canvas(page2, {
        scale: 2, // high quality
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff"
      });

      // Initialize jsPDF A4 format (210mm x 297mm)
      const pdf = new jsPDF("p", "mm", "a4");
      
      // Page 1
      const imgData1 = canvas1.toDataURL("image/jpeg", 0.95);
      pdf.addImage(imgData1, "JPEG", 0, 0, 210, 297);
      
      // Add Page 2
      pdf.addPage();
      const imgData2 = canvas2.toDataURL("image/jpeg", 0.95);
      pdf.addImage(imgData2, "JPEG", 0, 0, 210, 297);

      // Save PDF
      pdf.save("RRB NTPC Under Graduate 2025 cbt 2.pdf");

      document.body.removeChild(container);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setIsDownloadingPdf(false);
    }
  };


  return (
    <div className="min-h-screen bg-[#f5f5f5] text-slate-800 font-sans flex flex-col justify-between print:bg-white print:text-black">
      
      {/* 1. HEADER & TOP GOVERNMENT NAV BAR */}
      <header className="print:hidden">
        {/* Top bar */}
        <div className="bg-white text-[#003580] text-[11px] font-bold py-2.5 px-6 flex flex-col sm:flex-row justify-between items-center border-b-2 border-[#003580] h-auto sm:h-8">
          <div className="flex items-center space-x-1">
            <span>भारत सरकार</span>
            <span>|</span>
            <span className="font-bold text-[#003580]">Government of India</span>
          </div>
          <div className="flex items-center space-x-4 mt-1 sm:mt-0 text-[11px]">
            <span>रेल मंत्रालय</span>
            <span>|</span>
            <span>Ministry of Railways</span>
            <span>|</span>
            <span className="text-amber-600 font-bold">English | हिन्दी</span>
          </div>
        </div>

        {/* Main Header Banner */}
        <div className="bg-[#003580] text-white py-4 px-6 border-b-4 border-[#004a8f]">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between">
            
            {/* Logo and Typography */}
            <div className="flex items-center space-x-4 md:space-x-5 text-center md:text-left flex-col sm:flex-row">
              {/* RRB Logo Placeholder */}
              <div 
                className="w-12 h-12 rounded-full bg-white border-2 border-white flex flex-col items-center justify-center font-black text-[#003580] text-sm shrink-0 shadow-sm mb-2 sm:mb-0"
                id="rrb-logo"
              >
                RRB
              </div>

              {/* Headings */}
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-wide uppercase leading-none font-sans text-white">
                  Railway Recruitment Board
                </h1>
                <p className="text-sm sm:text-base text-gray-200 font-medium tracking-wide mt-1">
                  NTPC CBT-2 Scorecard – Centralized Employment Notice (CEN) 06/2024
                </p>
                <p className="text-[11px] text-gray-300 mt-0.5 italic">
                  Non-Technical Popular Categories Graduate and Under-Graduate Posts
                </p>
              </div>
            </div>

            {/* Official Badge on Right */}
            <div className="hidden lg:flex flex-col items-end text-xs text-blue-100 border-l border-blue-800 pl-6 h-12 justify-center">
              <span className="font-bold text-amber-300 uppercase tracking-widest text-[10px]">Candidate Gateway</span>
              <span>Centralized Employment Notice</span>
              <span className="font-mono text-white text-sm font-bold mt-0.5">CEN 06/2024</span>
            </div>

          </div>
        </div>

        {/* Navigation Bar */}
        <nav className="bg-[#004a8f] text-white py-2 px-6 shadow-sm border-b border-blue-900">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-1 font-sans text-[13px]">
              <button
                id="nav-home"
                onClick={() => { setActiveTab("home"); setShowResult(false); }}
                className={`px-4 py-1.5 rounded-[4px] font-bold tracking-wide transition-all ${
                  activeTab === "home" ? "bg-[#003580] text-white" : "text-gray-100 hover:bg-[#003580]"
                }`}
              >
                Home
              </button>

              <button
                id="nav-scorecard"
                onClick={() => { setActiveTab("scorecard"); }}
                className={`px-4 py-1.5 rounded-[4px] font-bold tracking-wide transition-all ${
                  activeTab === "scorecard" ? "bg-[#003580] text-white" : "text-gray-100 hover:bg-[#003580]"
                }`}
              >
                Scorecard Download
              </button>

              <button
                id="nav-notice"
                onClick={() => { setActiveTab("notice"); setShowResult(false); }}
                className={`px-4 py-1.5 rounded-[4px] font-bold tracking-wide transition-all ${
                  activeTab === "notice" ? "bg-[#003580] text-white" : "text-gray-100 hover:bg-[#003580]"
                }`}
              >
                Official Notice
              </button>

              <button
                id="nav-helpdesk"
                onClick={() => { setActiveTab("helpdesk"); setShowResult(false); }}
                className={`px-4 py-1.5 rounded-[4px] font-bold tracking-wide transition-all ${
                  activeTab === "helpdesk" ? "bg-[#003580] text-white" : "text-gray-100 hover:bg-[#003580]"
                }`}
              >
                Help Desk
              </button>
            </div>

            {/* Live Indicator Date/Time */}
            <div className="hidden sm:flex items-center text-xs text-blue-100 font-mono space-x-2">
              <Clock size={13} className="text-amber-300" />
              <span>Portal Time: 28-05-2026 15:28 Hrs IST</span>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center justify-between w-full">
              <span className="text-sm font-semibold text-white">CEN 06/2024 Portal</span>
              <button 
                id="mobile-menu-btn"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
                className="text-gray-100 hover:text-white focus:outline-none p-1.5"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {/* Mobile Dropdown */}
          {mobileMenuOpen && (
            <div className="md:hidden mt-2 bg-[#003580] border border-blue-900 rounded-[4px] py-2 px-1 flex flex-col space-y-1">
              <button
                id="mobile-nav-home"
                onClick={() => { setActiveTab("home"); setShowResult(false); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2 rounded text-sm font-bold ${
                  activeTab === "home" ? "bg-[#004a8f] text-white" : "text-gray-100"
                }`}
              >
                Home
              </button>
              <button
                id="mobile-nav-scorecard"
                onClick={() => { setActiveTab("scorecard"); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2 rounded text-sm font-bold ${
                  activeTab === "scorecard" ? "bg-[#004a8f] text-white" : "text-gray-100"
                }`}
              >
                Scorecard Download
              </button>
              <button
                id="mobile-nav-notice"
                onClick={() => { setActiveTab("notice"); setShowResult(false); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2 rounded text-sm font-bold ${
                  activeTab === "notice" ? "bg-[#004a8f] text-white" : "text-gray-100"
                }`}
              >
                Official Notice
              </button>
              <button
                id="mobile-nav-helpdesk"
                onClick={() => { setActiveTab("helpdesk"); setShowResult(false); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2 rounded text-sm font-bold ${
                  activeTab === "helpdesk" ? "bg-[#004a8f] text-white" : "text-gray-100"
                }`}
              >
                Help Desk
              </button>
            </div>
          )}
        </nav>
      </header>

      {/* 2. NOTICE BAR */}
      <section className="bg-[#fff3cd] border-b border-[#ffeeba] py-2.5 px-6 text-left text-[#856404] text-xs font-bold print:hidden" id="notice-bar">
        <div className="max-w-7xl mx-auto flex items-center justify-start flex-wrap gap-2">
          <span className="bg-[#dc3545] text-white text-[11px] font-bold px-2 py-0.5 rounded shrink-0 tracking-wider">
            NEW
          </span>
          <span className="leading-tight">
            Scorecard for NTPC CBT-2 CEN 06/2024 is now available for download. Candidates must download it before December 31, 2026.
          </span>
        </div>
      </section>

      {/* MAIN CONTENT GROUND */}
      <main className="grow py-6 px-4 md:px-6 lg:px-8 max-w-7xl w-full mx-auto print:p-0 print:m-0 print:max-w-full">
        
        {/* CONDITIONAL PAGE RENDER */}

        {/* TAB 1: HOME PAGE */}
        {activeTab === "home" && (
          <div className="space-y-6 animate-fadeIn">
            {/* Main Welcome Card */}
            <div className="bg-white border border-[#d1d5db] rounded-[4px] shadow-sm overflow-hidden flex flex-col">
              <div className="bg-[#f8f9fa] border-b border-[#d1d5db] px-[15px] py-[10px]">
                <h2 className="text-sm font-bold text-[#003580] uppercase tracking-wide font-sans">
                  रेलवे भर्ती बोर्ड (CEN 06/2024 NTPC भर्ती ) - मुख्य पृष्ठ / Portal Home
                </h2>
              </div>
              <div className="p-6">
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-sans">
                  Welcome to the Centralized Candidate Portal for the Second Stage Computer Based Test (CBT-2) scorecard queries. 
                  Under CEN 06/2024, the RRB conducts competitive examinations for hiring in Non-Technical Popular Categories (NTPC). 
                  The NTPC CBT-2 examination was successfully administered in multi-phases.
                </p>
                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-blue-200 bg-blue-50/50 p-4 rounded text-xs leading-relaxed">
                    <h3 className="font-bold text-blue-900 text-sm mb-1.5 font-sans">Direct Services</h3>
                    <p className="text-slate-600 mb-3">Login using registration ID and birth certificates to fetch valid scoring details.</p>
                    <button 
                      id="home-btn-form"
                      onClick={() => setActiveTab("scorecard")}
                      className="bg-[#003580] hover:bg-[#004a8f] text-white font-bold py-1.5 px-4 rounded-[3px] text-xs transition-colors cursor-pointer flex items-center space-x-1"
                    >
                      <span>Proceed to Scorecard Tool</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                  <div className="border border-emerald-200 bg-emerald-50/50 p-4 rounded text-xs leading-relaxed">
                    <h3 className="font-bold text-emerald-900 text-sm mb-1.5 font-sans">Post Allocations Info</h3>
                    <p className="text-slate-600 mb-3">Notice details regarding shortlisting cut-offs, typing skills test mandates & qualifying stages.</p>
                    <button 
                      id="home-btn-notice"
                      onClick={() => setActiveTab("notice")}
                      className="bg-[#004a8f] hover:bg-[#003580] text-white font-bold py-1.5 px-4 rounded-[3px] text-xs transition-colors cursor-pointer flex items-center space-x-1"
                    >
                      <span>View Notification PDF List</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Links panel */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Important Stats */}
              <div className="bg-white border border-[#d1d5db] rounded-[4px] shadow-sm overflow-hidden flex flex-col">
                <div className="bg-[#f8f9fa] border-b border-[#d1d5db] px-[15px] py-[10px]">
                  <h3 className="font-bold text-xs text-[#003580] tracking-wide uppercase font-sans">
                    Recruitment Facts
                  </h3>
                </div>
                <div className="p-4">
                  <ul className="text-xs space-y-2.5 text-slate-700 font-medium font-sans">
                    <li className="flex justify-between border-b border-gray-100 pb-1.5">
                      <span className="text-slate-500">Notice ID:</span>
                      <span className="font-bold text-[#003580]">CEN 06/2024</span>
                    </li>
                    <li className="flex justify-between border-b border-gray-100 pb-1.5">
                      <span className="text-slate-500">Stage:</span>
                      <span className="text-orange-600 font-bold">CBT-2 (Second Stage)</span>
                    </li>
                    <li className="flex justify-between border-b border-gray-100 pb-1.5">
                      <span className="text-slate-500">Total Valid Marks:</span>
                      <span>120 Marks Maximum</span>
                    </li>
                    <li className="flex justify-between pb-0">
                      <span className="text-slate-500">Help Desk Line:</span>
                      <span className="font-semibold text-blue-800 select-all font-mono">rrbntpc@indianrailways.gov.in</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Regional Boards */}
              <div className="bg-white border border-[#d1d5db] rounded-[4px] shadow-sm overflow-hidden flex flex-col md:col-span-2 font-sans">
                <div className="bg-[#f8f9fa] border-b border-[#d1d5db] px-[15px] py-[10px]">
                  <h3 className="font-bold text-xs text-[#003580] tracking-wide uppercase font-sans">
                    RRB Regional Directory Links (External)
                  </h3>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-[11px]">
                    {["Ahmedabad", "Ajmer", "Allahabad", "Bangalore", "Bhopal", "Bhubaneswar", "Bilaspur", "Chandigarh", "Chennai", "Gorakhpur", "Guwahati", "Mumbai"].map((city) => (
                      <a 
                        key={city} 
                        href={`#rrb-${city.toLowerCase()}`}
                        className="text-blue-700 hover:underline hover:text-orange-600 block py-1 border-b border-gray-50 flex items-center justify-between"
                      >
                        <span>RRB {city}</span>
                        <ExternalLink size={10} className="text-gray-400" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SCORECARD TAB (FORM AND RESULT PORTAL) */}
        {activeTab === "scorecard" && (
          <div className="space-y-6">

            {!showResult ? (
              /* FORM COMPONENT (Visible by default or on reset) */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-fadeIn">
                
                {/* Left side: Instructions & Dates Panel */}
                <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                  
                  {/* Important Dates Table */}
                  <div className="bg-white border border-[#d1d5db] rounded-[4px] shadow-sm overflow-hidden flex flex-col">
                    <div className="bg-[#f8f9fa] border-b border-[#d1d5db] px-[15px] py-[10px] flex items-center space-x-2">
                      <Calendar className="text-[#003580]" size={16} />
                      <h3 className="font-bold text-xs text-[#003580] tracking-wide uppercase font-sans">
                        Important Schedule CEN 06/2024
                      </h3>
                    </div>
                    
                    <div className="p-3.5">
                      <table className="w-full text-left text-xs border-collapse border border-[#d1d5db]" id="important-dates-table">
                        <thead>
                          <tr className="bg-[#f8f9fa] text-[#003580] border-b border-[#d1d5db] font-bold">
                            <th className="py-2.5 px-3 border border-[#d1d5db] text-left">Event Details (गतिविधि)</th>
                            <th className="py-2.5 px-3 border border-[#d1d5db] text-left">Active Date (निर्धारित तिथि)</th>
                          </tr>
                        </thead>
                        <tbody className="text-slate-700 divide-y divide-[#d1d5db]">
                          <tr className="hover:bg-gray-50 bg-white">
                            <td className="py-2 px-3 border-r border-[#d1d5db] font-medium">CBT-2 Written Examination Date</td>
                            <td className="py-2 px-3 font-mono font-semibold">18th Jan - 24th Jan, 2026</td>
                          </tr>
                          <tr className="hover:bg-gray-50 bg-white">
                            <td className="py-2 px-3 border-r border-[#d1d5db] font-medium">Official Result Publication</td>
                            <td className="py-2 px-3 font-mono font-semibold">15th May, 2026</td>
                          </tr>
                          <tr className="bg-[#fffdf0] hover:bg-yellow-50/50">
                            <td className="py-2 px-3 border-r border-[#d1d5db] font-medium text-amber-900">Scorecard Access Start Date</td>
                            <td className="py-2 px-3 font-mono text-amber-900 font-bold">26th May, 2026 (16:00 Hrs)</td>
                          </tr>
                          <tr className="bg-[#fff5f5] hover:bg-red-50/50">
                            <td className="py-2 px-3 border-r border-[#d1d5db] font-medium text-red-900">Scorecard Access End Date</td>
                            <td className="py-2 px-3 font-mono text-red-900 font-bold">30th June, 2026 (23:55 Hrs)</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Document Warning Info */}
                  <div className="bg-[#eaf4fe] border-l-4 border-[#004a8f] p-4 text-xs leading-relaxed text-[#1a5180] font-sans">
                    <h4 className="font-bold text-sm text-[#003580] mb-1 flex items-center space-x-1.5">
                      <ShieldCheck size={16} />
                      <span>Security & Integrity Verified</span>
                    </h4>
                    <p>
                      Candidate marks computation is protected under advanced security hashing. Please make sure that your roll assignment matches your official RRB admit slip. In case of verification issues, email immediately to help lines.
                    </p>
                  </div>
                </div>

                {/* Right side: Login Download Form (Main center element) */}
                <div className="lg:col-span-7">
                  <div className="bg-white border border-[#d1d5db] rounded-[4px] shadow-sm overflow-hidden flex flex-col">
                    <div className="bg-[#f8f9fa] border-b border-[#d1d5db] px-[15px] py-[10px]">
                      <h2 className="text-sm font-bold text-[#003580] uppercase tracking-wide font-sans">
                        Candidate Login – Download Scorecard
                      </h2>
                    </div>
                    
                    <div className="p-5 font-sans">
                      <form onSubmit={handleFormSubmit} className="space-y-4" id="scorecard-login-form">
                        
                        {/* Registration Number Input */}
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                            Registration Number (पंजीकरण संख्या) <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                              <User size={15} />
                            </span>
                            <input
                              type="text"
                              maxLength={16}
                              placeholder="e.g. Q62412948816"
                              value={registrationNumber}
                              onChange={(e) => setRegistrationNumber(e.target.value.replace(/[^a-zA-Z0-9]/g, ""))}
                              className={`w-full text-xs sm:text-sm py-2 px-10 border border-[#d1d5db] rounded-[3px] focus:outline-none focus:ring-1 focus:ring-[#003580] focus:border-[#003580] ${
                                formErrors.reg ? "border-red-500 bg-red-50" : ""
                              }`}
                              id="reg-input-field"
                            />
                          </div>
                          {formErrors.reg ? (
                            <p className="text-red-600 text-xs mt-1 font-medium">{formErrors.reg}</p>
                          ) : (
                            <p className="text-gray-400 text-[10px] mt-0.5">Enter 8 to 12 digit candidate registration ID received during application.</p>
                          )}
                        </div>

                        {/* Date of Birth Input */}
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                            Date of Birth (जन्म तिथि - DD/MM/YYYY) <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                              <Lock size={15} />
                            </span>
                            <input
                              type="date"
                              value={dob}
                              min="1980-01-01"
                              max="2012-12-31"
                              onChange={(e) => setDob(e.target.value)}
                              className={`w-full text-[#333] text-xs sm:text-sm py-2 px-10 border border-[#d1d5db] rounded-[3px] focus:outline-none focus:ring-1 focus:ring-[#003580] focus:border-[#003580] ${
                                formErrors.dob ? "border-red-500 bg-red-50" : ""
                              }`}
                              id="dob-input-field"
                            />
                          </div>
                          {formErrors.dob ? (
                            <p className="text-red-600 text-xs mt-1 font-medium">{formErrors.dob}</p>
                          ) : (
                            <p className="text-gray-400 text-[10px] mt-0.5">Provide birth date exactly as listed in your secondary education record.</p>
                          )}
                        </div>

                        {/* Captcha Security Verification */}
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                            Security Verification (कैप्चा कोड दर्ज करें) <span className="text-red-500">*</span>
                          </label>
                          <div className="flex flex-col sm:flex-row gap-3">
                            
                            {/* Captcha display block */}
                            <div className="flex items-center space-x-2">
                              <div 
                                className="bg-[#eee] border border-[#999] border-dashed px-4 py-2 font-mono text-lg font-black text-[#003580] tracking-[3px] select-none relative overflow-hidden flex items-center justify-center h-10 w-28"
                                id="captcha-box"
                              >
                                {/* Overlay lines to simulate captcha text distortion */}
                                <div className="absolute inset-0 border-t border-b-2 border-red-400 opacity-20 pointer-events-none transform -skew-y-12"></div>
                                <div className="absolute inset-0 border-l border-r-2 border-green-400 opacity-25 pointer-events-none transform skew-y-12"></div>
                                <span className="relative z-10 italic drop-shadow-sm select-none">{captchaCode}</span>
                              </div>

                              <button
                                type="button"
                                onClick={handleRefreshCaptcha}
                                className="p-2 border border-[#d1d5db] rounded-[3px] hover:bg-gray-100 text-[#003580] cursor-pointer"
                                title="Refresh Captcha"
                                id="captcha-refresh-btn"
                              >
                                <RefreshCw size={15} />
                              </button>
                            </div>

                            {/* Captcha Input Entry */}
                            <div className="grow">
                              <input
                                type="text"
                                value={captchaInput}
                                placeholder="Enter Captcha Code"
                                maxLength={6}
                                onChange={(e) => setCaptchaInput(e.target.value)}
                                className={`w-full text-xs sm:text-sm py-2 px-3 border border-[#d1d5db] rounded-[3px] focus:outline-none focus:ring-1 focus:ring-[#003580] focus:border-[#003580] font-mono tracking-wider placeholder:font-sans placeholder:tracking-normal uppercase ${
                                  formErrors.captcha ? "border-red-500 bg-red-50" : ""
                                }`}
                                id="captcha-input-field"
                              />
                            </div>

                          </div>
                          {formErrors.captcha && (
                            <p className="text-red-600 text-xs mt-1.5 font-medium">{formErrors.captcha}</p>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="pt-3 space-y-2.5">
                          <button
                            type="submit"
                            className="w-full bg-[#FF6600] text-white py-2.5 px-4 rounded-[3px] text-xs sm:text-sm font-bold uppercase tracking-wider shadow hover:bg-[#e65c00] transition-all duration-150 focus:outline-none cursor-pointer text-center"
                            id="submit-scorecard-btn"
                          >
                            View & Download Scorecard
                          </button>

                          <button
                            type="button"
                            onClick={handleResetForm}
                            className="w-full bg-[#6c757d] text-white py-2 px-4 rounded-[3px] text-xs font-semibold hover:bg-[#5a6268] transition-all duration-150 focus:outline-none cursor-pointer text-center"
                            id="reset-form-btn"
                          >
                            Reset Form (रीसेट करें)
                          </button>
                        </div>

                      </form>

                      {/* Password Note alert banner at the bottom of login card */}
                      <div className="mt-5 p-3.5 bg-[#fff8f0] border border-[#ffeeba] text-[#856404] text-[11px] rounded-[3px] leading-relaxed">
                        <strong>Note:</strong> Password is your Date of Birth in DDMMYYYY format. For example, if your DOB is 15-08-1995, your credentials password key is 15081995.
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              /* THE GENERATED SCORECARD RESULT */
              <div className="space-y-6">
                
                {/* Back Link Row */}
                <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-3 border border-[#d1d5db] rounded-[4px] shadow-sm print:hidden gap-3">
                  <button 
                    onClick={() => setShowResult(false)}
                    className="text-xs font-bold text-[#003580] hover:text-orange-500 flex items-center space-x-1 cursor-pointer"
                    id="back-to-input-btn-top"
                  >
                    <span>← Back to Download Portal</span>
                  </button>
                  
                  <div className="flex space-x-1.5">
                    <button 
                      onClick={handlePrint}
                      className="bg-[#6c757d] hover:bg-[#5a6268] text-white font-bold text-xs py-1.5 px-4 rounded-[3px] flex items-center space-x-1 shadow-sm transition-colors cursor-pointer"
                      id="action-print-btn"
                    >
                      <Printer size={13} />
                      <span>Print Scorecard</span>
                    </button>
                    <button 
                      onClick={downloadScorecardPDF}
                      disabled={isDownloadingPdf}
                      className={`bg-[#FF6600] hover:bg-[#e65c00] text-white font-bold text-xs py-1.5 px-4 rounded-[3px] flex items-center space-x-1 shadow-sm transition-all cursor-pointer ${
                        isDownloadingPdf ? "opacity-75 cursor-not-allowed" : ""
                      }`}
                      id="action-pdf-btn"
                    >
                      {isDownloadingPdf ? (
                        <>
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Generating PDF...</span>
                        </>
                      ) : (
                        <>
                          <Download size={13} />
                          <span>Download PDF</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Scorecard Layout Box (printable container) */}
                <div 
                  className="bg-white border-2 border-[#003580] rounded-[4px] p-6 sm:p-8 shadow-sm max-w-4xl mx-auto print:border-0 print:p-0 print:shadow-none"
                  id="printable-scorecard-area"
                >
                  
                  {/* Scorecard Official Header */}
                  <div className="border-b-2 border-[#122e5a] pb-4 mb-6 text-center text-slate-900 relative">
                    
                    {/* Watermark Logo Container (For real print layout effect) */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none z-0">
                      <div className="w-96 h-96 rounded-full border-8 border-slate-700 flex flex-col items-center justify-center font-serif">
                        <span className="text-xl font-bold">रेलवे भर्ती बोर्ड</span>
                        <span className="text-6xl font-black tracking-widest mt-2">RRB</span>
                        <span className="text-xl font-bold mt-2">GOVT. OF INDIA</span>
                      </div>
                    </div>

                    <div className="relative z-10">
                      <div className="text-xs font-semibold uppercase text-slate-600 tracking-wider">
                        भारत सरकार | GOVERNMENT OF INDIA
                      </div>
                      <div className="text-sm font-bold uppercase text-slate-800 mt-0.5 tracking-wide">
                        रेल मंत्रालय | MINISTRY OF RAILWAYS
                      </div>
                      <div className="text-lg sm:text-xl font-extrabold uppercase text-[#003580] mt-1.5 tracking-wider font-serif">
                        RAILWAY RECRUITMENT BOARDS (रेलवे भर्ती बोर्ड)
                      </div>
                      <div className="text-xs font-bold text-gray-500 tracking-widest mt-0.5 font-mono">
                        CEN No. 06/2024 (NTPC Recruitment)
                      </div>

                      <div className="mt-4 bg-[#013580] text-amber-200 py-1.5 px-3 rounded inline-block text-xs font-bold tracking-wide uppercase border border-blue-900 shadow-sm print:bg-slate-100 print:text-black">
                        PROVISIONAL SCORECARD FOR SECOND STAGE COMPUTER BASED TEST (CBT-2)
                      </div>
                    </div>

                  </div>

                   {/* AUTHENTIC RRB PORTAL SUB-TABS (Candidate details, Candidate Response, Score Card) */}
                   <div className="flex border-b border-[#d1d5db] mb-5 print:hidden" id="rrb-portal-result-subtabs">
                     <button
                       onClick={() => setResultSubTab("details")}
                       className={`py-2 px-3 sm:px-5 font-bold text-xs sm:text-sm border-b-2 transition-all cursor-pointer ${
                         resultSubTab === "details"
                           ? "border-[#003580] text-[#003580] bg-blue-50/50"
                           : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-gray-50/50"
                       }`}
                     >
                       Candidate details
                     </button>
                     <button
                       onClick={() => setResultSubTab("response")}
                       className={`py-2 px-3 sm:px-5 font-bold text-xs sm:text-sm border-b-2 transition-all cursor-pointer ${
                         resultSubTab === "response"
                           ? "border-[#003580] text-[#003580] bg-blue-50/50"
                           : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-gray-50/50"
                       }`}
                     >
                       Candidate Response
                     </button>
                     <button
                       onClick={() => setResultSubTab("scorecard")}
                       className={`py-2 px-3 sm:px-5 font-bold text-xs sm:text-sm border-b-2 transition-all cursor-pointer ${
                         resultSubTab === "scorecard"
                           ? "border-[#003580] text-[#003580] bg-blue-50/50"
                           : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-gray-50/50"
                       }`}
                     >
                       Score Card
                     </button>
                   </div>

                   {/* TAB CONTENT 1: CANDIDATE DETAILS & CITY INTIMATION SLIP */}
                   {resultSubTab === "details" && (
                     <div className="space-y-6 relative z-10 animate-fadeIn">
                       {/* Official Intimation Warnings Exactly matching Page 1 */}
                       <div className="bg-white border border-[#ffeeba] text-slate-800 p-4 rounded-[4px] shadow-sm leading-relaxed text-center font-sans space-y-1" style={{borderLeft: "5px solid #ff6600"}}>
                         <p className="text-red-600 font-extrabold text-[12px] sm:text-[13px] tracking-wide uppercase">
                           NOTE : THIS INTIMATION DOES NOT PERMIT YOU TO APPEAR IN THE EXAMINATION. THIS IS JUST TO INFORM YOU ABOUT YOUR EXAM DATE AND CITY AND ENABLE YOU TO MAKE TRAVEL ARRANGEMENTS.
                         </p>
                         <p className="text-[#003580] font-bold text-[12px] sm:text-[13px]">
                           नोट : यह सूचना परीक्षा में बैठने के लिए अनुमति नहीं है। यह केवल आपको परीक्षा शहर एवं दिनांक की जानकारी देने और यात्रा व्यवस्था के लिए है।
                         </p>
                       </div>

                       {/* Candidate Details Table */}
                       <div className="font-sans">
                         <h3 className="bg-[#f8f9fa] text-[#003580] font-bold text-sm py-2 px-3.5 uppercase tracking-wide border-l-4 border-[#003580] border-y border-r border-[#d1d5db] rounded-r-[3px] mb-3 print:bg-slate-100 print:text-black">
                           1. Candidate Exam Particulars / उम्मीदवार परीक्षा विवरण
                         </h3>
                         <div className="overflow-x-auto border border-[#d1d5db] rounded-[4px] bg-white">
                           <table className="w-full text-left text-xs sm:text-sm border-collapse">
                             <tbody className="text-slate-700 divide-y divide-[#d1d5db]">
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db] w-1/2">Applied RRB</td>
                                 <td className="py-2.5 px-4 font-bold text-[#003580] uppercase">{scorecardData?.rrbZone}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Registration Number</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-[#003580] select-all">{scorecardData?.registrationNumber}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Roll Number</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-[#003580] select-all">{scorecardData?.rollNumber}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Name of the Candidate</td>
                                 <td className="py-2.5 px-4 font-bold text-slate-800 uppercase select-all">{scorecardData?.candidateName}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Father's Name</td>
                                 <td className="py-2.5 px-4 font-semibold text-slate-700 uppercase">{scorecardData?.fatherName}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Date of Birth</td>
                                 <td className="py-2.5 px-4 font-mono font-semibold text-slate-700">{scorecardData?.dobString}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Community</td>
                                 <td className="py-2.5 px-4 font-bold text-slate-700">{scorecardData?.community}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">ExSM</td>
                                 <td className="py-2.5 px-4 font-bold text-slate-700">{scorecardData?.exsm}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">PwBD</td>
                                 <td className="py-2.5 px-4 font-bold text-slate-700">{scorecardData?.pwbd}</td>
                               </tr>
                             </tbody>
                           </table>
                         </div>
                       </div>

                       {/* City Intimation Details */}
                       <div className="font-sans">
                         <h3 className="bg-[#f8f9fa] text-[#003580] font-bold text-sm py-2 px-3.5 uppercase tracking-wide border-l-4 border-[#003580] border-y border-r border-[#d1d5db] rounded-r-[3px] mb-3 print:bg-slate-100 print:text-black">
                           2. Test Center and City Intimation Details / परीक्षा केंद्र और शहर विवरण
                         </h3>
                         <div className="overflow-x-auto border border-[#d1d5db] rounded-[4px] bg-white">
                           <table className="w-full text-left text-xs sm:text-sm border-collapse">
                             <tbody className="text-slate-700 divide-y divide-[#d1d5db]">
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db] w-1/2">Exam City (परीक्षा शहर)</td>
                                 <td className="py-2.5 px-4 font-bold text-slate-800">Greater Mumbai / Mumbai</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Exam State (परीक्षा राज्य)</td>
                                 <td className="py-2.5 px-4 font-bold text-slate-800">Maharashtra</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Date of Examination (परीक्षा तिथि)</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-[#003580]">{scorecardData?.cbtDate}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Shift & Shift Code (पाली एवं पाली कोड)</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{scorecardData?.venueShift}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Test Duration (परीक्षा अवधि)</td>
                                 <td className="py-2.5 px-4 font-semibold text-slate-700">120 Minutes (Minutes counts represent total valid answering phase)</td>
                               </tr>
                               <tr className="hover:bg-[#f0f9f4]/30">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Reporting Time (उपस्थित होने का समय)</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-emerald-800">07:30 AM</td>
                               </tr>
                               <tr className="hover:bg-[#fdf2f2]/30">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Gate Closure Time (प्रवेश बंद होने का समय)</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-red-600">08:30 AM</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Exam Start Time (परीक्षा प्रारंभ होने का समय)</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-slate-800">09:00 AM</td>
                               </tr>
                             </tbody>
                           </table>
                         </div>
                       </div>

                       {/* Portal Information Box */}
                       <div className="bg-gray-50 border border-slate-200 rounded-[4px] p-4 text-[11px] leading-relaxed text-slate-500 font-sans">
                         <p className="font-bold text-slate-700 uppercase mb-1">Additional Candidate Information:</p>
                         <p>
                           - Please produce an original Photo ID (such as Aadhaar Card, Voters Card, driving license, etc.) matching instructions for authentication at the exam venue.<br />
                           - Bring a printed copy of the E-Call Letter which is made available for download 4 days prior to your actual exam date. E-Call Letter would contain exact address & landmark of your Test Center Venue.
                         </p>
                       </div>
                     </div>
                   )}

                   {/* TAB CONTENT 2: CANDIDATE RESPONSE SHEET MOCK VIEW */}
                   {resultSubTab === "response" && (
                     <div className="space-y-6 relative z-10 animate-fadeIn font-sans">
                       <div className="bg-white border border-[#d1d5db] rounded-[4px] p-4 bg-[#fdfdfd]">
                         <h4 className="text-sm font-bold text-[#003580] mb-2">Candidate Question Paper & Answer Keys</h4>
                         <p className="text-xs text-slate-600 leading-relaxed mb-4">
                           Below is the generated representative assessment question paper for RRB NTPC Under Graduate CBT-2, showing the correct key evaluation and your selected answers.
                         </p>

                         {/* Questions container */}
                         <div className="space-y-5">
                           {[
                             {
                               num: 1,
                               id: "962450119842",
                               question: "Which of the following metallic substances has the highest thermal conductivity at standard temperature?",
                               options: ["A. Copper (ताँबा)", "B. Silver (चाँदी)", "C. Aluminum (एल्युमिनियम)", "D. Gold (सोना)"],
                               correct: "B. Silver (चाँदी)",
                               chosen: "B",
                               status: "Answered"
                             },
                             {
                               num: 2,
                               id: "962450119843",
                               question: "If 15 men can complete a civil work in 20 days, how many total days will 20 men take to complete the exact same task?",
                               options: ["A. 15 Days (दिन)", "B. 10 Days (दिन)", "C. 12 Days (दिन)", "D. 18 Days (दिन)"],
                               correct: "A. 15 Days (दिन)",
                               chosen: "A",
                               status: "Answered"
                             },
                             {
                               num: 3,
                               id: "962450119844",
                               question: "In which year did Mahatma Gandhi lead the historic Dandi Salt March from Sabarmati Ashram?",
                               options: ["A. 1920", "B. 1930", "C. 1942", "D. 1915"],
                               correct: "B. 1930",
                               chosen: "B",
                               status: "Answered"
                             },
                             {
                               num: 4,
                               id: "962450119845",
                               question: "Select the related letter/number pattern from the options provided: BEYOND is coded as BDEYNO, then PROMISE should be coded as:",
                               options: ["A. EIOPMRS", "B. EIMOPRS", "C. EIMOPR", "D. EIMPOSR"],
                               correct: "B. EIMOPRS",
                               chosen: "B",
                               status: "Answered"
                             },
                             {
                               num: 5,
                               id: "962450119846",
                               question: "The chemical formula representing Plaster of Paris is mathematically written as:",
                               options: ["A. CaSO4 · 2H2O", "B. CaSO4 · 1/2H2O", "C. CuSO4 · 5H2O", "D. CaCO3"],
                               correct: "B. CaSO4 · 1/2H2O",
                               chosen: "C",
                               status: "Answered (Incorrect)"
                             }
                           ].map((q) => (
                             <div key={q.num} className="border border-slate-200 rounded-[3px] overflow-hidden text-xs">
                               <div className="bg-slate-50 p-2.5 font-bold text-slate-800 border-b border-slate-200 flex justify-between items-center bg-gray-100">
                                 <span>Question No. {q.num}</span>
                                 <span className="font-mono text-[10px] text-gray-500">ID: {q.id}</span>
                               </div>
                               <div className="p-3 bg-white space-y-3">
                                 <p className="font-medium text-slate-900">{q.question}</p>
                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-3">
                                   {q.options.map((opt, i) => {
                                     const isCorrect = opt.startsWith(q.chosen) && q.chosen !== "C" && q.num === 5 ? false : opt.includes(q.correct.split(". ")[1] || "dummy");
                                     return (
                                       <div 
                                         key={i} 
                                         className={`p-2 rounded border ${
                                           isCorrect ? "bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold" : "border-slate-100"
                                         }`}
                                       >
                                         <span className="mr-1">{opt}</span>
                                         {isCorrect && <span className="text-emerald-700 font-bold ml-1">✓ (Correct Key)</span>}
                                       </div>
                                     );
                                   })}
                                 </div>

                                 <div className="border-t border-dashed border-slate-200 pt-2.5 mt-2 flex justify-between text-[11px] text-gray-500 font-semibold">
                                   <div>Status: <span className="font-bold text-slate-700">{q.status}</span></div>
                                   <div>Chosen Option: <span className="font-bold text-[#003580] bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">{q.chosen}</span></div>
                                 </div>
                               </div>
                             </div>
                           ))}
                         </div>
                       </div>
                     </div>
                   )}

                   {/* TAB CONTENT 3: OFFICIAL SCORE CARD DETAILS SECTION */}
                   {resultSubTab === "scorecard" && (
                     <div className="space-y-6 relative z-10 animate-fadeIn">
                       <div className="font-sans">
                         <h3 className="bg-[#f8f9fa] text-[#003580] font-bold text-sm py-2 px-3.5 uppercase tracking-wide border-l-4 border-[#003580] border-y border-r border-[#d1d5db] rounded-r-[3px] mb-4 print:bg-slate-100 print:text-black flex justify-between items-center">
                           <span>Score Card Details of CBT- II</span>
                           <span className="text-[11px] text-gray-500 font-semibold">(कंप्यूटर आधारित परीक्षा - II स्कोर कार्ड विवरण)</span>
                         </h3>

                          <div className="overflow-x-auto border border-[#d1d5db] rounded-[4px] shadow-sm bg-white">
                           <table className="w-full text-left text-xs sm:text-[13px] border-collapse">
                             <tbody className="text-slate-700 divide-y divide-[#d1d5db]">
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db] w-1/2">Applied RRB</td>
                                 <td className="py-2.5 px-4 font-bold text-[#003580] uppercase">{scorecardData?.rrbZone}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Registration Number</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-[#003580] select-all">{scorecardData?.registrationNumber}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Roll Number</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-[#003580] select-all">{scorecardData?.rollNumber}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Name of the Candidate</td>
                                 <td className="py-2.5 px-4 font-bold text-slate-800 uppercase select-all">{scorecardData?.candidateName}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Date of Birth</td>
                                 <td className="py-2.5 px-4 font-mono font-semibold text-slate-700">{scorecardData?.dobString}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Community</td>
                                 <td className="py-2.5 px-4 font-bold text-slate-700">{scorecardData?.community}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">ExSM</td>
                                 <td className="py-2.5 px-4 font-bold text-slate-700">{scorecardData?.exsm}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">PwBD</td>
                                 <td className="py-2.5 px-4 font-bold text-slate-700">{scorecardData?.pwbd}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Date of CBT</td>
                                 <td className="py-2.5 px-4 font-mono font-semibold text-slate-700">{scorecardData?.cbtDate}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Venue Code / Shift</td>
                                 <td className="py-2.5 px-4 font-mono font-semibold text-slate-700">{scorecardData?.venueShift}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Total No. of Questions in the Paper</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-slate-700">{scorecardData?.totalQuestions}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">No. of Question cancelled/Ignored</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-slate-700">{scorecardData?.questionsIgnored}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Total No. Of Valid Questions</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-slate-700">{scorecardData?.totalValidQuestions}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-600 border-r border-[#d1d5db]">Total No. of Questions Attempted</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-slate-700">{scorecardData?.questionsAttempted}</td>
                               </tr>
                               <tr className="hover:bg-[#f0f9f4]/40">
                                 <td className="py-2.5 px-4 font-semibold text-emerald-950 border-r border-[#d1d5db]">No. of Question answered correctly</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-emerald-700">+{scorecardData?.correctAnswers}</td>
                               </tr>
                               <tr className="hover:bg-[#fdf2f2]/40">
                                 <td className="py-2.5 px-4 font-semibold text-red-950 border-r border-[#d1d5db]">No. of Question answered incorrectly</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-red-600">{scorecardData?.wrongAnswers}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-800 border-r border-[#d1d5db]">Raw Marks (Marks Out of Total Valid Questions)</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-slate-800 select-all">{scorecardData?.rawMarks}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50">
                                 <td className="py-2.5 px-4 font-semibold text-slate-800 border-r border-[#d1d5db]">Pro-rated Raw Marks out of 120</td>
                                 <td className="py-2.5 px-4 font-mono font-bold text-slate-800 select-all">{scorecardData?.prorated120}</td>
                               </tr>
                               <tr className="hover:bg-gray-50/50 font-medium bg-[#fcfcfc]">
                                 <td className="py-2.5 px-4 font-semibold text-slate-800 border-r border-[#d1d5db]">Pro-rated Raw Marks out of 100 (Percentage)</td>
                                 <td className="py-2.5 px-4 font-mono font-black text-slate-800 select-all">{scorecardData?.prorated100}</td>
                               </tr>
                               <tr className="bg-[#fffdf0] hover:bg-yellow-50/50 font-bold">
                                 <td className="py-3 px-4 border-r border-[#d1d5db] text-[#003580]">Whether shortlisted for TST (Yes/No)</td>
                                 <td className={`py-3 px-4 text-base font-black tracking-wide ${
                                   scorecardData?.shortlistedTST === "Yes" ? "text-emerald-700" : "text-red-600"
                                 }`}>{scorecardData?.shortlistedTST}</td>
                               </tr>
                             </tbody>
                           </table>
                         </div>

                         {/* Officialignored Note */}
                         <div className="mt-3 text-red-700 font-medium text-[11px] leading-relaxed">
                           Note: If you have attempted the question(s) that have been ignored, it would not be considered during evaluation and will not be shown in the attempted questions count.
                         </div>

                         {/* Pending status & Version matches bottom of Page 2 */}
                         <div className="mt-5 flex justify-between items-center text-xs font-semibold text-slate-600 border-t border-slate-100 pt-4">
                           <span className="tracking-wide uppercase text-[#003580] bg-blue-50 px-2.5 py-1 rounded border border-blue-200">Pending</span>
                           <span className="font-mono text-gray-400">Version 15.03.01</span>
                         </div>
                       </div>

                       {/* SECTION C: FINAL STATUS */}
                       <div className="relative z-10 font-sans">
                         <h3 className="bg-[#f8f9fa] text-[#003580] font-bold text-xs py-2 px-3.5 uppercase tracking-wide border-l-4 border-[#003580] border-y border-r border-[#d1d5db] rounded-r-[3px] mb-3 print:bg-slate-100 print:text-black">
                           3. SHORT-LISTING STATEMENTS (शॉर्टलिस्टिंग विवरण)
                         </h3>

                         <div className="border border-[#d1d5db] rounded-[4px] p-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#fdfdfd]">
                           <div className="text-xs space-y-1 text-center sm:text-left">
                             <p className="font-bold text-slate-800 text-sm">
                               Whether Shortlisted for CBT Stage-3 Typing Skill Test (TST)?
                             </p>
                             <p className="text-[#003580] font-semibold text-[11px]">
                               (क्या आपको अगले चरण (टाइपिंग टेस्ट) के लिए शॉर्टलिस्ट किया गया है?)
                             </p>
                             <p className="text-gray-400 text-[10px]">
                               Note: Selection is provisional and values shown are derived from normalized cut-off criteria.
                             </p>
                           </div>

                           <div className="shrink-0 flex items-center space-x-2">
                             {scorecardData?.shortlistedTST === "Yes" ? (
                               <div className="flex items-center space-x-1.5 bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-4 py-2 rounded-[3px] text-base">
                                 <CheckCircle2 size={20} className="text-emerald-700" />
                                 <span>YES (हाँ)</span>
                               </div>
                             ) : (
                               <div className="flex items-center space-x-1.5 bg-red-100 text-red-800 border border-red-300 font-bold px-4 py-2 rounded-[3px] text-base">
                                 <XCircle size={20} className="text-red-700" />
                                 <span>NO (नहीं)</span>
                               </div>
                             )}
                           </div>
                         </div>
                       </div>
                     </div>
                   )}

                  {/* PORTAL DISCLAIMER GRID */}
                  <div className="border border-[#ffeeba] rounded-[4px] bg-[#fffbf0] p-3.5 text-xs leading-relaxed text-[#856404] font-medium font-sans">
                    <p className="font-bold text-[#003580] underline uppercase mb-1">Government Evaluation Notes & Disclaimer:</p>
                    <p className="text-[11px] leading-relaxed">
                      1. The scorecard published on this digital dashboard is strictly provisional. Marks values are generated mathematically based on recruitment parameters of CEN 06/2024.<br />
                      2. Normalization process uses standard multi-session formulas adjusted for level dynamics across matching examination slots.<br />
                      3. Post-Stage shortlisting status is governed strictly by the respective RRBs. In case of matching score discrepancies, the manual verification registries maintained in person with the respective board shall be deemed final.
                    </p>
                  </div>

                  {/* SIGNATURE AREA (REALISTIC GOVERNMENT LOOK) */}
                  <div className="mt-8 flex justify-between items-end border-t border-gray-100 pt-6 font-sans">
                    <div className="text-left font-mono text-[9px] text-gray-400 select-all">
                      Generation Code: CEN2024_NTPC_CBT2_{scorecardData?.registrationNumber}_VERIFIED
                    </div>
                    <div className="text-right flex flex-col items-center">
                      {/* Fake signature print line */}
                      <div className="text-center italic font-serif text-slate-400 text-[11px] mb-1">
                        Signed Digitally (EC-RRB)
                      </div>
                      <div className="text-xs font-bold uppercase text-[#003580] tracking-wide border-t border-slate-500 pt-1 leading-none">
                        Member Secretary
                      </div>
                      <div className="text-[10px] text-gray-500 font-medium mt-1">
                        Railway Recruitment Board
                      </div>
                    </div>
                  </div>

                </div>

                {/* Return portal block below print */}
                <div className="pt-2 text-center print:hidden">
                  <button
                    onClick={() => setShowResult(false)}
                    className="bg-white border border-[#d1d5db] hover:bg-gray-50 text-[#003580] font-bold py-2 px-6 rounded-[3px] shadow-sm text-xs cursor-pointer transition-colors focus:outline-none"
                    id="back-to-input-btn-bottom"
                  >
                    ← Check Another Candidate Scorecard (दूसरा अंक पत्र देखें)
                  </button>
                </div>

              </div>
            )}

            {/* INSTRUCTIONS SECTION (Built for form context as requested) */}
            <div className="bg-white p-6 shadow-sm border border-[#d1d5db] rounded-[4px] print:hidden">
              <div className="flex items-center space-x-2 border-b border-[#d1d5db] pb-2.5 mb-4">
                <AlertCircle className="text-[#003580]" size={20} />
                <h2 className="text-sm sm:text-base font-bold text-[#003580] uppercase tracking-wide font-sans">
                  Instructions for Candidates
                </h2>
              </div>
              
              <ol className="text-xs text-slate-700 space-y-2.5 list-none pl-0 font-sans">
                <li className="flex items-start">
                  <span className="font-bold text-[#003580] bg-[#f8f9fa] w-6 h-6 rounded-full flex items-center justify-center shrink-0 mr-3 text-xs border border-[#d1d5db]">
                    1
                  </span>
                  <p className="pt-0.5 leading-relaxed">Please enter your valid 10-digit Registration Number and Date of Birth matching your Matriculation Certificate.</p>
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-[#003580] bg-[#f8f9fa] w-6 h-6 rounded-full flex items-center justify-center shrink-0 mr-3 text-xs border border-[#d1d5db]">
                    2
                  </span>
                  <p className="pt-0.5 leading-relaxed">The CBT-2 Scorecard contains details of marks secured in the Second Stage Computer Based Test (CEN 06/2024) held for NTPC Graduate and Under Graduate posts.</p>
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-[#003580] bg-[#f8f9fa] w-6 h-6 rounded-full flex items-center justify-center shrink-0 mr-3 text-xs border border-[#d1d5db]">
                    3
                  </span>
                  <p className="pt-0.5 leading-relaxed">For Security reasons, please verify the Captcha code shown in the image exactly. In case the characters are not readable, you may click the Refresh Captcha link to generate a new security string.</p>
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-[#003580] bg-[#f8f9fa] w-6 h-6 rounded-full flex items-center justify-center shrink-0 mr-3 text-xs border border-[#d1d5db]">
                    4
                  </span>
                  <p className="pt-0.5 leading-relaxed">Candidates are advised to download and print their scorecard for future selection rounds, including the Computer Based Aptitude Test (CBAT) or typing tests.</p>
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-[#003580] bg-[#f8f9fa] w-6 h-6 rounded-full flex items-center justify-center shrink-0 mr-3 text-xs border border-[#d1d5db]">
                    5
                  </span>
                  <p className="pt-0.5 leading-relaxed">In case of any discrepancies in candidate profile data or calculations, please submit a query via the 'Help Desk' tab immediately with supporting registration documents.</p>
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-[#003580] bg-[#f8f9fa] w-6 h-6 rounded-full flex items-center justify-center shrink-0 mr-3 text-xs border border-[#d1d5db]">
                    6
                  </span>
                  <p className="pt-0.5 leading-relaxed">Under no circumstances should registration credentials be shared with unauthorized third parties. RRB is not liable for data misuse.</p>
                </li>
              </ol>
            </div>

          </div>
        )}

        {/* TAB 3: OFFICIAL NOTICE TAB */}
        {activeTab === "notice" && (
          <div className="bg-white p-6 shadow-sm border border-[#d1d5db] rounded-[4px] font-sans">
            <h2 className="text-base sm:text-lg font-bold text-[#003580] border-b border-[#d1d5db] pb-3 mb-4 uppercase">
              Centralized Notices & Orders – CEN 06/2024
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
              Find below the official document publications released by the Railway Recruitment Boards regarding the NTPC selection stages, exam level structures, answer keys evaluations, and normalization rules.
            </p>

            <div className="space-y-3">
              {[
                {
                  id: "01",
                  title: "Detailed Normalization Formula Policy and Level Index Parameters for NTPC Examination",
                  date: "26-05-2026",
                  size: "1.42 MB"
                },
                {
                  id: "02",
                  title: "Stage-2 Computer Based Test CBT-2 Results shortlisting cutoff marks parameters per region",
                  date: "15-05-2026",
                  size: "896 KB"
                },
                {
                  id: "03",
                  title: "Advisory notice for Candidates regarding the dynamic captcha login security module upgrades",
                  date: "10-05-2026",
                  size: "450 KB"
                },
                {
                  id: "04",
                  title: "Original Centralized Employment Notification CEN 06/2024 terms & service requirements",
                  date: "14-09-2024",
                  size: "3.2 MB"
                }
              ].map((doc) => (
                <div key={doc.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 border border-[#d1d5db] hover:bg-gray-50 rounded-[4px] text-slate-800 transition-colors bg-[#fdfdfd]">
                  <div className="flex items-start space-x-3">
                    <span className="bg-[#f0f4f9] text-[#003580] font-sans border border-[#d1d5db] px-2 py-1 rounded-[3px] shrink-0 font-bold text-[10px] mt-0.5">
                      PDF
                    </span>
                    <div>
                      <h4 className="text-xs sm:text-sm font-semibold text-[#003580] hover:underline cursor-pointer">
                        {doc.title}
                      </h4>
                      <p className="text-[10px] text-gray-500 font-mono mt-0.5">Published Date: {doc.date} | ID: CEN-06/NOT-{doc.id}</p>
                    </div>
                  </div>
                  <div className="mt-2.5 sm:mt-0 flex items-center space-x-4 self-end sm:self-auto shrink-0 pl-11 sm:pl-0">
                    <span className="text-[11px] text-gray-500 font-mono">{doc.size}</span>
                    <button 
                      onClick={() => alert(`Downloading Document: CEN-06/NOT-${doc.id}`)}
                      className="text-white bg-[#003580] hover:bg-blue-800 p-2 rounded-[3px] transition-colors cursor-pointer"
                      title="Download Document file"
                    >
                      <Download size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: HELPDESK QUERY SYSTEM */}
        {activeTab === "helpdesk" && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch font-sans">
            
            {/* Guide Info */}
            <div className="md:col-span-5 bg-white p-6 shadow-sm border border-[#d1d5db] rounded-[4px] flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-[#003580] border-b border-[#d1d5db] pb-2.5 mb-4 uppercase">
                  RRB NTPC Resolution Center
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed space-y-3 mb-4">
                  Candidates who have doubts about their computed pro-rata scores or normalization parameters are advised to raise queries via this desk.
                </p>
                
                <div className="space-y-3.5 text-xs text-slate-700">
                  <div className="flex items-start space-x-2">
                    <span className="text-[#FF6600] font-bold mr-1 shrink-0">■</span>
                    <p className="leading-relaxed">Provide correct Email and valid Registration Number so RRB officials can query records quickly.</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="text-[#FF6600] font-bold mr-1 shrink-0">■</span>
                    <p className="leading-relaxed">Expected Response TAT is 48 working hours from receipt of the complaint dossier.</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="text-[#FF6600] font-bold mr-1 shrink-0">■</span>
                    <p className="leading-relaxed">Official communication is sent exclusively to the verified candidate email address.</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-[#d1d5db] pt-4 text-xs">
                <p className="font-semibold text-slate-800">Support Desk Mail ID:</p>
                <p className="font-mono text-[#003580] font-bold text-xs bg-[#f8f9fa] border border-[#d1d5db] p-2 mt-1.5 select-all rounded-[3px] text-center">
                  rrbntpc@indianrailways.gov.in
                </p>
              </div>
            </div>

            {/* Help Question Submission Form */}
            <div className="md:col-span-7 bg-white p-6 shadow-sm border border-[#d1d5db] rounded-[4px]">
              <h3 className="text-base font-bold text-[#003580] pb-2.5 mb-4 border-b border-[#d1d5db] uppercase">
                Submit a Support Ticket / Issue Request
              </h3>

              <form onSubmit={handleHelpSubmit} className="space-y-4" id="helpdesk-query-form">
                
                {/* Email Entry */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Your Contact Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. amit.kumar@gmail.com"
                    value={helpEmail}
                    onChange={(e) => setHelpEmail(e.target.value)}
                    className="w-full text-xs py-2.5 px-3 border border-[#d1d5db] rounded-[3px] focus:outline-none focus:ring-1 focus:ring-[#003580] focus:border-[#003580]"
                    id="help-email-input"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Registration No (Optional / Recommended) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Registration Number
                    </label>
                    <input
                      type="text"
                      maxLength={12}
                      placeholder="e.g. 2410198425"
                      value={helpRegNo}
                      onChange={(e) => setHelpRegNo(e.target.value.replace(/\D/g, ""))}
                      className="w-full text-xs py-2.5 px-3 border border-[#d1d5db] rounded-[3px] focus:outline-none focus:ring-1 focus:ring-[#003580] focus:border-[#003580]"
                      id="help-reg-input"
                    />
                  </div>

                  {/* Issue Category */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Query Category
                    </label>
                    <select
                      value={helpCategory}
                      onChange={(e) => setHelpCategory(e.target.value)}
                      className="w-full text-xs py-2.5 px-3 border border-[#d1d5db] bg-white rounded-[3px] focus:outline-none focus:ring-1 focus:ring-[#003580] cursor-pointer"
                      id="help-category-select"
                    >
                      <option>Discrepancy in Scorecard Details</option>
                      <option>Incorrect Father/Name Spelling</option>
                      <option>CBT-2 Normalization Marks Issue</option>
                      <option>Shortlisting status validation question</option>
                      <option>Other Login issues</option>
                    </select>
                  </div>
                </div>

                {/* Complaint Message Body */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Please describe your concern details <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Explain what needs to be verified on your scorecard in detail..."
                    value={helpMessage}
                    onChange={(e) => setHelpMessage(e.target.value)}
                    className="w-full text-xs py-2 px-3 border border-[#d1d5db] rounded-[3px] focus:outline-none focus:ring-1 focus:ring-[#003580] focus:border-[#003580]"
                    id="help-message-textarea"
                  />
                </div>

                {/* Simulated Feedbacks */}
                {helpStatus === "success" && (
                  <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-[3px] text-xs">
                    <p className="font-bold flex items-center space-x-1">
                      <CheckCircle2 size={14} className="text-emerald-700" />
                      <span>Ticket Submitted Successfully!</span>
                    </p>
                    <p className="mt-0.5 font-mono text-[10px]">Your tracking ID: RRB-CEN06-TK{Math.floor(100000 + Math.random() * 900000)}. A confirmation email has been dispatched.</p>
                  </div>
                )}

                {helpStatus === "error" && (
                  <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-[3px] text-sm font-bold">
                    Please fill out all mandatory fields before resolving.
                  </div>
                )}

                <button
                  type="submit"
                  className="bg-[#003580] hover:bg-[#002860] text-white font-bold text-xs py-2.5 px-6 rounded-[3px] uppercase tracking-wider transition-colors cursor-pointer"
                  id="helpdesk-submit-btn"
                >
                  Submit Query Ticket
                </button>

              </form>
            </div>

          </div>
        )}

      </main>

      {/* 6. FOOTER */}
      <footer className="bg-[#0c1f40] text-gray-400 py-6 px-4 md:px-6 lg:px-8 border-t-4 border-[#FF6600] print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-center md:text-left gap-4 text-xs">
          
          <div>
            <p className="font-semibold text-white">
              © 2024 Railway Recruitment Board | Government of India
            </p>
            <p className="mt-0.5 text-[11px] text-gray-500">
              CEN No. 06/2024 (Non-Technical Popular Categories Scorecard Portal Gateway)
            </p>
            <p className="mt-1 text-[11px]">
              Support & Helpdesk Line:{" "}
              <a href="mailto:rrbntpc@indianrailways.gov.in" className="text-blue-400 hover:underline hover:text-amber-300 font-mono select-all">
                rrbntpc@indianrailways.gov.in
              </a>
            </p>
          </div>

          {/* Footer Navigation Links */}
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[11px]">
            <a href="#privacy" className="hover:text-white hover:underline">Privacy Policy</a>
            <span>|</span>
            <a href="#disclaimer" className="hover:text-white hover:underline">Disclaimer</a>
            <span>|</span>
            <a href="#accessibility" className="hover:text-white hover:underline">Screen Reader Access</a>
            <span>|</span>
            <button 
              id="footer-back-to-top"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="text-amber-400 hover:text-white font-semibold transition-colors"
            >
              Back to Top
            </button>
          </div>

        </div>
      </footer>

      {/* Custom print CSS simulation rules so printable cards output beautifully */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          /* Hide standard screen elements on print */
          header, nav, footer, #notice-bar, button, inputCheck, .print\\:hidden {
            display: none !important;
          }
          main {
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
          }
          #printable-scorecard-area {
            border: 1px solid #c0c0c0 !important;
            padding: 20px !important;
            margin: 0 auto !important;
            max-width: 100% !important;
            box-shadow: none !important;
          }
          /* Keep proper colors on tables when printing */
          th {
            background-color: #f0f4f9 !important;
            color: black !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .bg-emerald-100 {
            background-color: #e6f4ea !important;
            color: #137333 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .bg-red-100 {
            background-color: #fce8e6 !important;
            color: #c5221f !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>

    </div>
  );
}
