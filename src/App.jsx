import React, { useMemo, useState, useEffect } from 'react';
import { starterSchemes } from './data/schemes';
import { db, auth } from "./firebase";
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "firebase/auth";

import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  writeBatch
} from "firebase/firestore";

const ADMIN_UID = "nZW17Nt6ifOMDcQBg3TOLQJ1roy2";

const copy = {
  en: { tagline: 'A simple way to discover support from government programmes.', search: 'Search schemes, scholarships or benefits...', check: 'Check Scheme Eligibility', scholarship: 'Find Scholarships', explore: 'Explore Government Schemes', voice: 'Voice Assistance', language: 'Select Language', admin: 'Admin Page', home: 'Home', welcome: 'Find the support you may be eligible for', sub: 'One place to discover government schemes and scholarships. Simple, clear and accessible.', popular: 'Explore services', searchResults: 'Search results', all: 'All', schemes: 'Government Schemes', scholarships: 'Scholarships', noResults: 'No matching items. Try another search.', open: 'Visit official website', formTitle: 'Basic eligibility check', formIntro: 'Enter a few details to see relevant official portals. This demo does not make an official eligibility decision.', age: 'Age', category: 'Category', income: 'Annual family income', occupation: 'Occupation', education: 'Education level', student: 'Student', farmer: 'Farmer', worker: 'Labourer', other: 'Other', any: 'Any / Not specified', general: 'General', obc: 'OBC', sc: 'SC', st: 'ST', minority: 'Minority', low: 'Below ₹1 lakh', mid: '₹1–3 lakh', high: 'Above ₹3 lakh', school: 'School', puc: 'PUC', ug: 'Undergraduate', pg: 'Postgraduate', submit: 'Show useful portals', resultTitle: 'Useful official portals', resultText: 'Based on the details entered, these portals may be useful. Check each scheme’s full rules before applying.', adminTitle: 'Admin dashboard', adminIntro: 'Add or remove scheme cards shown on this website.', schemeName: 'Scheme name', type: 'Type', description: 'Description', url: 'Official website URL', add: 'Add scheme', remove: 'Remove', saved: 'Saved in this browser only', voiceTip: 'Tap the microphone and say what you are looking for.', startVoice: 'Start voice search', voiceUnsupported: 'Voice recognition is not available in this browser. Try Google Chrome.', privacy: 'Do not enter Aadhaar numbers, bank account numbers or other sensitive ID details.', disclaimer: 'Important: This is a student project prototype, not a government website. Scheme examples and filters are for demonstration only. Always verify eligibility, documents and deadlines on the official department portal or at your Gram Panchayat.' },
  kn: { tagline: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ಸುಲಭವಾಗಿ ಹುಡುಕಿ.', search: 'ಯೋಜನೆಗಳು ಅಥವಾ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ಹುಡುಕಿ...', check: 'ಯೋಜನೆ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ', scholarship: 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಹುಡುಕಿ', explore: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ', voice: 'ಧ್ವನಿ ಸಹಾಯ', language: 'ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ', admin: 'ನಿರ್ವಾಹಕ ಪುಟ', home: 'ಮುಖಪುಟ', welcome: 'ನಿಮಗೆ ಹೊಂದುವ ಸರ್ಕಾರಿ ನೆರವು ಹುಡುಕಿ', sub: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ ತಿಳಿಯಿರಿ.', popular: 'ಸೇವೆಗಳು', searchResults: 'ಹುಡುಕಾಟದ ಫಲಿತಾಂಶಗಳು', all: 'ಎಲ್ಲವೂ', schemes: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು', scholarships: 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು', noResults: 'ಹೊಂದುವ ಮಾಹಿತಿ ಸಿಗಲಿಲ್ಲ. ಬೇರೆ ಪದ ಬಳಸಿ.', open: 'ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ತೆರೆಯಿರಿ', formTitle: 'ಮೂಲ ಅರ್ಹತಾ ಪರಿಶೀಲನೆ', formIntro: 'ಸಂಬಂಧಿತ ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ಗಳನ್ನು ತಿಳಿಯಲು ಕೆಲವು ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ. ಇದು ಅಧಿಕೃತ ಅರ್ಹತಾ ನಿರ್ಧಾರವಲ್ಲ.', age: 'ವಯಸ್ಸು', category: 'ವರ್ಗ', income: 'ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ', occupation: 'ಉದ್ಯೋಗ', education: 'ಶಿಕ್ಷಣ ಮಟ್ಟ', student: 'ವಿದ್ಯಾರ್ಥಿ', farmer: 'ರೈತ', worker: 'ಕಾರ್ಮಿಕ', other: 'ಇತರೆ', any: 'ಯಾವುದಾದರೂ / ತಿಳಿದಿಲ್ಲ', general: 'ಸಾಮಾನ್ಯ', obc: 'ಒಬಿಸಿ', sc: 'ಎಸ್‌ಸಿ', st: 'ಎಸ್‌ಟಿ', minority: 'ಅಲ್ಪಸಂಖ್ಯಾತ', low: '₹1 ಲಕ್ಷಕ್ಕಿಂತ ಕಡಿಮೆ', mid: '₹1–3 ಲಕ್ಷ', high: '₹3 ಲಕ್ಷಕ್ಕಿಂತ ಹೆಚ್ಚು', school: 'ಶಾಲೆ', puc: 'ಪಿಯುಸಿ', ug: 'ಪದವಿ', pg: 'ಸ್ನಾತಕೋತ್ತರ', submit: 'ಉಪಯುಕ್ತ ಪೋರ್ಟಲ್‌ಗಳನ್ನು ತೋರಿಸಿ', resultTitle: 'ಉಪಯುಕ್ತ ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ಗಳು', resultText: 'ಈ ವಿವರಗಳಿಗೆ ಈ ಪೋರ್ಟಲ್‌ಗಳು ಉಪಯುಕ್ತವಾಗಬಹುದು. ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮೊದಲು ಸಂಪೂರ್ಣ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.', adminTitle: 'ನಿರ್ವಾಹಕ ಫಲಕ', adminIntro: 'ಈ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ತೋರಿಸುವ ಯೋಜನೆಗಳನ್ನು ಸೇರಿಸಿ ಅಥವಾ ತೆಗೆದುಹಾಕಿ.', schemeName: 'ಯೋಜನೆಯ ಹೆಸರು', type: 'ಪ್ರಕಾರ', description: 'ವಿವರಣೆ', url: 'ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ URL', add: 'ಯೋಜನೆ ಸೇರಿಸಿ', remove: 'ತೆಗೆದುಹಾಕಿ', saved: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಉಳಿಯುತ್ತದೆ', voiceTip: 'ಮೈಕ್ರೋಫೋನ್ ಒತ್ತಿ ನಿಮಗೆ ಬೇಕಾದುದನ್ನು ಹೇಳಿ.', startVoice: 'ಧ್ವನಿ ಹುಡುಕಾಟ ಪ್ರಾರಂಭಿಸಿ', voiceUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. Chrome ಬಳಸಿ.', privacy: 'ಆಧಾರ್ ಸಂಖ್ಯೆ, ಬ್ಯಾಂಕ್ ಖಾತೆ ಸಂಖ್ಯೆ ಅಥವಾ ಇತರೆ ಖಾಸಗಿ ಗುರುತಿನ ವಿವರಗಳನ್ನು ನಮೂದಿಸಬೇಡಿ.', disclaimer: 'ಮುಖ್ಯ ಸೂಚನೆ: ಇದು ವಿದ್ಯಾರ್ಥಿ ಯೋಜನೆಯ ಮಾದರಿ ಮಾತ್ರ; ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್ ಅಲ್ಲ. ಯೋಜನೆಗಳ ಉದಾಹರಣೆಗಳು ಮತ್ತು ಫಿಲ್ಟರ್‌ಗಳು ಪ್ರದರ್ಶನಕ್ಕಾಗಿ ಮಾತ್ರ. ಅರ್ಹತೆ ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕವನ್ನು ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಅಥವಾ ಗ್ರಾಮ ಪಂಚಾಯತ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.' },
  hi: { tagline: 'सरकारी योजनाएँ और छात्रवृत्तियाँ आसानी से खोजें।', search: 'योजना या छात्रवृत्ति खोजें...', check: 'योजना पात्रता जाँचें', scholarship: 'छात्रवृत्तियाँ खोजें', explore: 'सरकारी योजनाएँ देखें', voice: 'आवाज़ सहायता', language: 'भाषा चुनें', admin: 'एडमिन पेज', home: 'होम', welcome: 'अपने लिए उपयोगी सरकारी सहायता खोजें', sub: 'सरकारी योजनाओं और छात्रवृत्तियों की जानकारी एक ही जगह।', popular: 'सेवाएँ देखें', searchResults: 'खोज परिणाम', all: 'सभी', schemes: 'सरकारी योजनाएँ', scholarships: 'छात्रवृत्तियाँ', noResults: 'कोई परिणाम नहीं मिला। दूसरा शब्द आज़माएँ।', open: 'आधिकारिक वेबसाइट खोलें', formTitle: 'बुनियादी पात्रता जाँच', formIntro: 'उपयोगी आधिकारिक पोर्टल देखने के लिए कुछ जानकारी दें। यह आधिकारिक पात्रता निर्णय नहीं है।', age: 'आयु', category: 'श्रेणी', income: 'परिवार की वार्षिक आय', occupation: 'व्यवसाय', education: 'शिक्षा स्तर', student: 'विद्यार्थी', farmer: 'किसान', worker: 'मज़दूर', other: 'अन्य', any: 'कोई भी / निर्दिष्ट नहीं', general: 'सामान्य', obc: 'ओबीसी', sc: 'एससी', st: 'एसटी', minority: 'अल्पसंख्यक', low: '₹1 लाख से कम', mid: '₹1–3 लाख', high: '₹3 लाख से अधिक', school: 'स्कूल', puc: 'पीयूसी', ug: 'स्नातक', pg: 'स्नातकोत्तर', submit: 'उपयोगी पोर्टल दिखाएँ', resultTitle: 'उपयोगी आधिकारिक पोर्टल', resultText: 'ये पोर्टल उपयोगी हो सकते हैं। आवेदन से पहले सभी नियम जाँचें।', adminTitle: 'एडमिन डैशबोर्ड', adminIntro: 'इस वेबसाइट पर दिखने वाले योजना कार्ड जोड़ें या हटाएँ।', schemeName: 'योजना का नाम', type: 'प्रकार', description: 'विवरण', url: 'आधिकारिक वेबसाइट URL', add: 'योजना जोड़ें', remove: 'हटाएँ', saved: 'केवल इसी ब्राउज़र में सेव होगा', voiceTip: 'माइक दबाएँ और अपनी ज़रूरत बोलें।', startVoice: 'आवाज़ से खोज शुरू करें', voiceUnsupported: 'इस ब्राउज़र में आवाज़ पहचान उपलब्ध नहीं है। Chrome आज़माएँ।', privacy: 'आधार नंबर, बैंक खाता नंबर या अन्य निजी पहचान विवरण न डालें।', disclaimer: 'महत्वपूर्ण: यह छात्र परियोजना का प्रोटोटाइप है, सरकारी वेबसाइट नहीं। उदाहरण और फ़िल्टर केवल प्रदर्शन के लिए हैं। पात्रता और अंतिम तिथि आधिकारिक पोर्टल या ग्राम पंचायत से जाँचें।' }
};

export default function App() {
  useEffect(() => {
    async function testFirebase() {
      try {
        const snapshot = await getDocs(collection(db, "schemes"));

        console.log("Firebase connected successfully!");
        console.log("Number of schemes:", snapshot.size);

      } catch (error) {
        console.error("Firebase connection failed:", error);
      }
    }

    testFirebase();
  }, []);
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();
  }, []);
  const [lang, setLang] = useState('en');
  const [page, setPage] = useState('home');
  const [currentUser, setCurrentUser] = useState(null);
  // Load schemes from Firebase and upload existing schemes if needed
  useEffect(() => {
    async function loadSchemes() {
      try {
        const schemesRef = collection(db, "schemes");
        let snapshot = await getDocs(schemesRef);

        // Upload existing schemes if Firestore is empty
        if (snapshot.empty && currentUser?.uid === ADMIN_UID) {
          const batch = writeBatch(db);

          starterSchemes.forEach((item) => {
            const { id, ...schemeData } = item;

            batch.set(
              doc(db, "schemes", String(id)),
              schemeData
            );
          });

          await batch.commit();

          console.log("Existing schemes uploaded to Firebase!");

          snapshot = await getDocs(schemesRef);
        }

        // Display schemes from Firebase
        if (!snapshot.empty) {
          const firebaseSchemes = snapshot.docs.map((document) => ({
            ...document.data(),
            id: document.id
          }));

          setSchemes(firebaseSchemes);
          console.log("Schemes loaded from Firebase:", firebaseSchemes.length);
        }

      } catch (error) {
        console.error("Error loading schemes:", error);
      }
    }

    loadSchemes();
  }, [currentUser]);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [schemes, setSchemes] = useState(() => { try { return JSON.parse(localStorage.getItem('janaseva-items')) || starterSchemes; } catch { return starterSchemes; } });
  const [form, setForm] = useState({ age: '', category: '', income: '', occupation: '', education: '' });
  const [showResults, setShowResults] = useState(false);
  const emptyScheme = {
    name: '',
    type: 'Government Scheme',
    description: '',
    fullDescription: '',
    eligibility: '',
    benefits: '',
    documents: '',
    application: '',
    applicationUrl: '',
    url: '',
    sourceUrl: '',
    lastVerified: ''
  };

  const [newItem, setNewItem] = useState(emptyScheme);
  const [isEditing, setIsEditing] = useState(false);
  const t = copy[lang];

  React.useEffect(() => { localStorage.setItem('janaseva-items', JSON.stringify(schemes)); }, [schemes]);
  const visibleItems = useMemo(() => schemes.filter(item => (filter === 'All' || item.type === filter) && `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(query.toLowerCase())), [schemes, filter, query]);
  const scholarships = schemes.filter(s => s.type === 'Scholarship');
  const governmentSchemes = schemes.filter(s => s.type !== 'Scholarship');

  const recommendedSchemes = useMemo(() => {
    const occupation = form.occupation;
    const education = form.education;

    // Students are shown scholarship opportunities
    if (occupation === 'Student' || education !== '') {
      return schemes.filter(item => item.type === 'Scholarship');
    }

    // Farmers are shown farmer-related schemes
    if (occupation === 'Farmer') {
      return schemes.filter(item =>
        item.category?.toLowerCase().includes('farmer')
      );
    }

    // Labourers are shown potentially relevant welfare schemes
    if (occupation === 'Labourer') {
      return schemes.filter(item =>
        ['healthcare', 'rural households'].includes(
          item.category?.toLowerCase()
        )
      );
    }

    // Other users can explore all schemes
    return schemes.filter(item => item.type !== 'Scholarship');
  }, [schemes, form.occupation, form.education]);

  async function handleGoogleSignIn() {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      alert("Google sign-in successful!");
    } catch (error) {
      console.error("Google sign-in error:", error);
      alert("Sign-in failed. Please try again.");
    }
  }

  async function handleLogout() {
    try {
      await signOut(auth);
      alert("Logged out successfully!");
    } catch (error) {
      console.error(error);
    }
  }
  function go(next) { setPage(next); setShowResults(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function startVoice() {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) { alert(t.voiceUnsupported); return; }
    const recognition = new Speech();
    recognition.lang = ({ en: 'en-IN', kn: 'kn-IN', hi: 'hi-IN' })[lang];
    recognition.onresult = e => { setQuery(e.results[0][0].transcript); setPage('home'); };
    recognition.onerror = () => alert(t.voiceUnsupported);
    recognition.start();
  }
  function editItem(item) {
    setNewItem({
      ...emptyScheme,
      ...item
    });

    setIsEditing(true);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  async function removeItem(item) {
    if (!currentUser || currentUser.uid !== ADMIN_UID) {
      alert("You are not authorised to remove schemes.");
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to remove this scheme?"
    );

    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "schemes", String(item.id)));

      setSchemes(list =>
        list.filter(x => x.id !== item.id)
      );

      alert("Scheme removed successfully!");

    } catch (error) {
      console.error("Error removing scheme:", error);
      alert("Unable to remove scheme.");
    }
  }

  async function addItem(e) {
    e.preventDefault();

    // Check admin permission
    if (!currentUser || currentUser.uid !== ADMIN_UID) {
      alert("You are not authorised to manage schemes.");
      return;
    }

    if (!newItem.name.trim() || !newItem.url.trim()) {
      alert("Please enter the scheme name and official website URL.");
      return;
    }

    try {
      if (isEditing) {
        // Update existing scheme in Firebase
        const { id, ...schemeData } = newItem;

        await updateDoc(
          doc(db, "schemes", String(id)),
          schemeData
        );

        setSchemes(list =>
          list.map(item =>
            item.id === id ? { ...newItem } : item
          )
        );

        alert("Scheme updated successfully!");

      } else {
        // Add new scheme to Firebase
        const schemeData = {
          ...newItem,
          category: "Added by admin"
        };

        const documentRef = await addDoc(
          collection(db, "schemes"),
          schemeData
        );

        setSchemes(list => [
          ...list,
          { ...schemeData, id: documentRef.id }
        ]);

        alert("Scheme added successfully!");
      }

      setNewItem(emptyScheme);
      setIsEditing(false);

    } catch (error) {
      console.error("Error saving scheme:", error);
      alert("Unable to save scheme. Please check your connection and permissions.");
    }
  }

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={() => go('home')}><span className="brand-mark">ಜ</span><span><b>JANASEVA</b><small>SCHEME & SCHOLARSHIP FINDER</small></span></button>
      <nav><button onClick={() => go('home')}>{t.home}</button><button onClick={() => go('admin')}>⚙ {t.admin}</button><label className="language">🌐 <select value={lang} onChange={e => setLang(e.target.value)} aria-label={t.language}><option value="en">English</option><option value="kn">ಕನ್ನಡ</option><option value="hi">हिन्दी</option></select></label></nav>
    </header>

    {page === 'home' && <main>
      <section className="hero-home">
        <div className="hero-content"><span className="eyebrow">✦ GOVERNMENT SUPPORT, MADE SIMPLE</span><h1>JANASEVA</h1><h2>{t.welcome}</h2><p>{t.tagline}</p>
          <div className="searchbar"><span>⌕</span><input value={query} onChange={e => { setQuery(e.target.value); setFilter('All'); }} placeholder={t.search} /><button onClick={() => { setFilter('All'); go('browse'); }}>Search</button></div>
          <div className="hero-note">🔒 Simple • Accessible • Helpful</div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="sun"></div><div className="house">🏡</div><div className="art-card art-one">🎓 <span>Education</span></div><div className="art-card art-two">🌾 <span>Rural support</span></div><div className="art-card art-three">📋 <span>Public services</span></div></div>
      </section>

      <section className="quick-section" id="explore"><div className="section-heading"><div><span className="eyebrow">GET STARTED</span><h2>{t.popular}</h2></div><span className="heading-line"></span></div>
        <div className="action-grid">
          <button className="action-card green" onClick={() => go('eligibility')}><span className="action-icon">🔍</span><span className="action-title">{t.check}</span><small>Answer a few basic questions</small><b className="arrow">↗</b></button>
          <button className="action-card blue" onClick={() => { setFilter('Scholarship'); go('scholarships'); }}><span className="action-icon">🎓</span><span className="action-title">{t.scholarship}</span><small>Support for students</small><b className="arrow">↗</b></button>
          <button className="action-card orange" onClick={() => { setFilter('Government Scheme'); go('schemes'); }}><span className="action-icon">📋</span><span className="action-title">{t.explore}</span><small>Discover public welfare services</small><b className="arrow">↗</b></button>
          <button className="action-card purple" onClick={() => go('voice')}><span className="action-icon">🎙️</span><span className="action-title">{t.voice}</span><small>Search using your voice</small><b className="arrow">↗</b></button>
          <button className="action-card pale" onClick={() => document.querySelector('.language select')?.focus()}><span className="action-icon">🌐</span><span className="action-title">{t.language}</span><small>English · ಕನ್ನಡ · हिन्दी</small><b className="arrow">↗</b></button>
        </div>
      </section>

      <section className="browse-section"><div className="section-heading"><div><span className="eyebrow">DISCOVER</span><h2>Popular official portals</h2></div><button className="text-link" onClick={() => { setFilter('All'); go('browse'); }}>View all →</button></div><div className="portal-strip">{starterSchemes.slice(0, 3).map(item => <article className="portal-mini" key={item.id}><span>{item.type === 'Scholarship' ? '🎓' : '🏛️'}</span><div><b>{item.name}</b><small>{item.type}</small></div><a href={item.url} target="_blank" rel="noreferrer" aria-label={t.open}>↗</a></article>)}</div></section>
      <p className="disclaimer">ⓘ {t.disclaimer}</p>
    </main>}

    {(page === 'browse' || page === 'scholarships' || page === 'schemes') && <main className="inner-page"><button className="back-link" onClick={() => go('home')}>← {t.home}</button><span className="eyebrow">JANASEVA DIRECTORY</span><h1>{page === 'scholarships' ? t.scholarships : page === 'schemes' ? t.schemes : 'Explore all services'}</h1><div className="searchbar inner-search"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search} /></div><div className="filter-row"><button className={filter === 'All' ? 'filter active' : 'filter'} onClick={() => setFilter('All')}>{t.all}</button><button className={filter === 'Government Scheme' ? 'filter active' : 'filter'} onClick={() => setFilter('Government Scheme')}>{t.schemes}</button><button className={filter === 'Scholarship' ? 'filter active' : 'filter'} onClick={() => setFilter('Scholarship')}>{t.scholarships}</button></div><div className="scheme-grid">{visibleItems.length ? visibleItems.map(item => <SchemeCard key={item.id} item={item} t={t} />) : <p>{t.noResults}</p>}</div></main>}

    {page === 'eligibility' && <main className="inner-page"><button className="back-link" onClick={() => go('home')}>← {t.home}</button><span className="eyebrow">PERSONALISED DISCOVERY</span><h1>{t.formTitle}</h1><p className="page-intro">{t.formIntro}</p><p className="privacy-note">🔐 {t.privacy}</p><section className="form-panel"><div className="form-grid">
      <label>{t.age}<input type="number" min="1" max="120" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} placeholder="e.g. 20" /></label>
      <label>{t.category}<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option value="">{t.any}</option>{['General', 'OBC', 'SC', 'ST', 'Minority'].map(x => <option key={x} value={x}>{t[x.toLowerCase()] || x}</option>)}</select></label>
      <label>{t.income}<select value={form.income} onChange={e => setForm({ ...form, income: e.target.value })}><option value="">{t.any}</option><option>{t.low}</option><option>{t.mid}</option><option>{t.high}</option></select></label>
      <label>{t.occupation}<select value={form.occupation} onChange={e => setForm({ ...form, occupation: e.target.value })}><option value="">{t.any}</option><option value="Student">{t.student}</option><option value="Farmer">{t.farmer}</option><option value="Labourer">{t.worker}</option><option value="Other">{t.other}</option></select></label>
      <label>{t.education}<select value={form.education} onChange={e => setForm({ ...form, education: e.target.value })}><option value="">{t.any}</option><option>{t.school}</option><option>{t.puc}</option><option>{t.ug}</option><option>{t.pg}</option></select></label>
    </div><button className="primary-btn" onClick={() => setShowResults(true)}>{t.submit} →</button></section>
      {showResults && <section className="results-panel"><h2>✓ {t.resultTitle}</h2><p>{t.resultText}</p><div className="scheme-grid">
        {recommendedSchemes.length > 0 ? (
          recommendedSchemes.map(item => (
            <SchemeCard key={item.id} item={item} t={t} />
          ))
        ) : (
          <p>No matching schemes found. Try exploring all available schemes.</p>
        )}
      </div></section>}
    </main>}

    {page === 'voice' && <main className="inner-page voice-page"><button className="back-link" onClick={() => go('home')}>← {t.home}</button><div className="voice-panel"><div className="mic-large">🎙️</div><span className="eyebrow">VOICE SEARCH</span><h1>{t.voice}</h1><p>{t.voiceTip}</p><button className="primary-btn" onClick={startVoice}>{t.startVoice}</button><div className="searchbar inner-search"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search} /></div><button className="secondary-btn" onClick={() => go('browse')}>Show matching results →</button></div></main>}

    {page === 'admin' && <main className="inner-page">

      <button className="back-link" onClick={() => go('home')}>
        ← {t.home}
      </button>

      <span className="eyebrow">JANASEVA • ADMIN</span>

      <h1>{t.adminTitle}</h1>
      {currentUser ? (
        <div>
          <p>Signed in as: {currentUser.email}</p>
          <button onClick={handleLogout}>Logout</button>
        </div>
      ) : (
        <button className="primary-btn" onClick={handleGoogleSignIn}>
          Sign in with Google
        </button>
      )}
      <p className="page-intro">
        Add complete government scheme and scholarship information.
      </p>
      {currentUser?.uid === ADMIN_UID ? (
        <>
          <div className="admin-warning">
            ✓ Admin access enabled. Changes are saved to the shared database.
          </div>

          <form className="form-panel admin-form" onSubmit={addItem}>

            <h2>Basic Information</h2>

            <label>
              Scheme Name
              <input
                required
                value={newItem.name}
                onChange={e => setNewItem({ ...newItem, name: e.target.value })}
                placeholder="Enter scheme name"
              />
            </label>

            <label>
              Scheme Type
              <select
                value={newItem.type}
                onChange={e => setNewItem({ ...newItem, type: e.target.value })}
              >
                <option>Government Scheme</option>
                <option>Scholarship</option>
              </select>
            </label>

            <label>
              Short Description
              <textarea
                rows="2"
                value={newItem.description}
                onChange={e => setNewItem({ ...newItem, description: e.target.value })}
                placeholder="Short description for the scheme card"
              />
            </label>

            <label>
              Full Description
              <textarea
                rows="4"
                value={newItem.fullDescription}
                onChange={e => setNewItem({ ...newItem, fullDescription: e.target.value })}
                placeholder="Explain the scheme in detail"
              />
            </label>

            <h2>Eligibility and Benefits</h2>

            <label>
              Eligibility Criteria
              <textarea
                rows="4"
                value={newItem.eligibility}
                onChange={e => setNewItem({ ...newItem, eligibility: e.target.value })}
                placeholder="Who can apply for this scheme?"
              />
            </label>

            <label>
              Benefits
              <textarea
                rows="4"
                value={newItem.benefits}
                onChange={e => setNewItem({ ...newItem, benefits: e.target.value })}
                placeholder="What benefits does the scheme provide?"
              />
            </label>

            <h2>Application Information</h2>

            <label>
              Required Documents
              <textarea
                rows="4"
                value={newItem.documents}
                onChange={e => setNewItem({ ...newItem, documents: e.target.value })}
                placeholder="Enter required documents"
              />
            </label>

            <label>
              How to Apply
              <textarea
                rows="4"
                value={newItem.application}
                onChange={e => setNewItem({ ...newItem, application: e.target.value })}
                placeholder="Explain the application procedure"
              />
            </label>

            <label>
              Application Link
              <input
                type="url"
                value={newItem.applicationUrl}
                onChange={e => setNewItem({ ...newItem, applicationUrl: e.target.value })}
                placeholder="https://..."
              />
            </label>

            <h2>Official Information</h2>

            <label>
              Official Website URL
              <input
                type="url"
                required
                value={newItem.url}
                onChange={e => setNewItem({ ...newItem, url: e.target.value })}
                placeholder="https://..."
              />
            </label>

            <label>
              Official Source URL (Optional)
              <input
                type="url"
                value={newItem.sourceUrl}
                onChange={e => setNewItem({ ...newItem, sourceUrl: e.target.value })}
                placeholder="https://..."
              />
            </label>

            <label>
              Last Verified Date
              <input
                type="date"
                value={newItem.lastVerified}
                onChange={e => setNewItem({ ...newItem, lastVerified: e.target.value })}
              />
            </label>

            <button className="primary-btn" type="submit">
              {isEditing ? 'Update Scheme' : '＋ Add Scheme'}
            </button>

            {isEditing && (
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  setNewItem(emptyScheme);
                  setIsEditing(false);
                }}
              >
                Cancel
              </button>
            )}

          </form>

          <section className="admin-list">

            <h2>Current Listings ({schemes.length})</h2>

            {schemes.map(item => (

              <div className="admin-row" key={item.id}>

                <div>
                  <b>{item.name}</b>
                  <small>{item.type}</small>
                </div>

                <button
                  type="button"
                  onClick={() => editItem(item)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => removeItem(item)}
                >
                  {t.remove}
                </button>

              </div>

            ))}

          </section>
        </>
      ) : (
        <div className="admin-warning">
          <h3>Admin Access Required</h3>
          <p>
            {currentUser
              ? "You are not authorised to manage schemes."
              : "Please sign in with your authorised Google account."}
          </p>
        </div>
      )}

    </main>}
    <footer><b>JANASEVA</b><span>Student project prototype · Not an official government service</span></footer>
  </div>;
}

function SchemeCard({ item, t }) {

  return (

    <article className="scheme-card">

      <div className="scheme-symbol">
        {item.type === 'Scholarship' ? '🎓' : '🏛️'}
      </div>

      <span className="tag">{item.type}</span>

      <h3>{item.name}</h3>

      <p>{item.description}</p>

      <details className="scheme-details">

        <summary>View More Details ↓</summary>

        {item.fullDescription && (
          <div>
            <h4>About the Scheme</h4>
            <p>{item.fullDescription}</p>
          </div>
        )}

        {item.eligibility && (
          <div>
            <h4>Eligibility Criteria</h4>
            <p>{item.eligibility}</p>
          </div>
        )}

        {item.benefits && (
          <div>
            <h4>Benefits</h4>
            <p>{item.benefits}</p>
          </div>
        )}

        {(item.documents || item.docs) && (
          <div>
            <h4>Required Documents</h4>
            <p style={{ whiteSpace: 'pre-line' }}>
              {item.documents || item.docs}
            </p>
          </div>
        )}

        {item.application && (
          <div>
            <h4>How to Apply</h4>
            <p>{item.application}</p>
          </div>
        )}

        {item.lastVerified && (
          <p className="verified-date">
            Last Verified: {item.lastVerified}
          </p>
        )}

        {item.sourceUrl && (
          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noreferrer"
          >
            View Official Source ↗
          </a>
        )}

        {item.applicationUrl && (
          <a
            className="scheme-link"
            href={item.applicationUrl}
            target="_blank"
            rel="noreferrer"
          >
            Apply Now ↗
          </a>
        )}

      </details>

      {item.url && (
        <a
          className="scheme-link"
          href={item.url}
          target="_blank"
          rel="noreferrer"
        >
          Visit Official Website ↗
        </a>
      )}

    </article>

  );
}
