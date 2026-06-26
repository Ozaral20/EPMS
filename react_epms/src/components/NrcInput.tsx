// // components/NrcInput.tsx
// import React, { useState, useEffect } from "react";

// // State/Region Data (1-14)
// const REGIONS = [
//   { value: "1", label: "1", name: "Kachin State" },
//   { value: "2", label: "2", name: "Kayah State" },
//   { value: "3", label: "3", name: "Kayin State" },
//   { value: "4", label: "4", name: "Chin State" },
//   { value: "5", label: "5", name: "Sagaing Region" },
//   { value: "6", label: "6", name: "Tanintharyi Region" },
//   { value: "7", label: "7", name: "Bago Region" },
//   { value: "8", label: "8", name: "Magway Region" },
//   { value: "9", label: "9", name: "Mandalay Region" },
//   { value: "10", label: "10", name: "Mon State" },
//   { value: "11", label: "11", name: "Rakhine State" },
//   { value: "12", label: "12", name: "Yangon Region" },
//   { value: "13", label: "13", name: "Shan State" },
//   { value: "14", label: "14", name: "Ayeyarwady Region" },
// ];

// // Township Codes by Region
// const TOWNSHIPS_BY_REGION: Record<
//   string,
//   Array<{ value: string; label: string }>
// > = {
//   "1": [
//     { value: "BaMaNa", label: "BaMaNa" },
//     { value: "KhaHpaNa", label: "KhaHpaNa" },
//     { value: "DaHpaYa", label: "DaHpaYa" },
//     { value: "HaPaNa", label: "HaPaNa" },
//     { value: "HpaKaNa", label: "HpaKaNa" },
//     { value: "AhGaYa", label: "AhGaYa" },
//     { value: "KaMaTa", label: "KaMaTa" },
//     { value: "KaPaTa", label: "KaPaTa" },
//     { value: "KhaLaHpa", label: "KhaLaHpa" },
//     { value: "LaGaNa", label: "LaGaNa" },
//     { value: "MaKhaBa", label: "MaKhaBa" },
//     { value: "MaSaNa", label: "MaSaNa" },
//     { value: "MaKaTa", label: "MaKaTa" },
//     { value: "MaNyaNa", label: "MaNyaNa" },
//     { value: "MaMaNa", label: "MaMaNa" },
//     { value: "MaKaNa", label: "MaKaNa" },
//     { value: "MaLaNa", label: "MaLaNa" },
//     { value: "NaMaNa", label: "NaMaNa" },
//     { value: "PaWaNa", label: "PaWaNa" },
//     { value: "PaNaDa", label: "PaNaDa" },
//     { value: "PaTaAh", label: "PaTaAh" },
//     { value: "SaDaNa", label: "SaDaNa" },
//     { value: "YaBaYa", label: "YaBaYa" },
//     { value: "YaKaNa", label: "YaKaNa" },
//     { value: "SaBaNa", label: "SaBaNa" },
//     { value: "SaPaYa", label: "SaPaYa" },
//     { value: "TaNaNa", label: "TaNaNa" },
//     { value: "TaSaLa", label: "TaSaLa" },
//     { value: "WaMaNa", label: "WaMaNa" },
//   ],
//   "2": [
//     { value: "BaLaKha", label: "BaLaKha" },
//     { value: "DaMaSa", label: "DaMaSa" },
//     { value: "HpaSaNa", label: "HpaSaNa" },
//     { value: "HpaYaSa", label: "HpaYaSa" },
//     { value: "LaKaNa", label: "LaKaNa" },
//     { value: "MaSaNa", label: "MaSaNa" },
//     { value: "YaTaNa", label: "YaTaNa" },
//     { value: "YaThaNa", label: "YaThaNa" },
//   ],
//   "3": [
//     { value: "BaGaLa", label: "BaGaLa" },
//     { value: "LaBaNa", label: "LaBaNa" },
//     { value: "BaAhNa", label: "BaAhNa" },
//     { value: "HpaPaNa", label: "HpaPaNa" },
//     { value: "BaThaSa", label: "BaThaSa" },
//     { value: "KaMaMa", label: "KaMaMa" },
//     { value: "KaKaYa", label: "KaKaYa" },
//     { value: "KaDaNa", label: "KaDaNa" },
//     { value: "KaSaKa", label: "KaSaKa" },
//     { value: "KaDaTa", label: "KaDaTa" },
//     { value: "LaThaNa", label: "LaThaNa" },
//     { value: "MaWaTa", label: "MaWaTa" },
//     { value: "PaKaNa", label: "PaKaNa" },
//     { value: "YaYaTha", label: "YaYaTha" },
//     { value: "SaKaLa", label: "SaKaLa" },
//     { value: "ThaTaNa", label: "ThaTaNa" },
//     { value: "ThaTaKa", label: "ThaTaKa" },
//     { value: "WaLaMa", label: "WaLaMa" },
//   ],
//   "4": [
//     { value: "KaKhaNa", label: "KaKhaNa" },
//     { value: "HpaLaNa", label: "HpaLaNa" },
//     { value: "HaKhaNa", label: "HaKhaNa" },
//     { value: "KaPaLa", label: "KaPaLa" },
//     { value: "MaTaPa", label: "MaTaPa" },
//     { value: "MaTaNa", label: "MaTaNa" },
//     { value: "PaLaWa", label: "PaLaWa" },
//     { value: "YaZaNa", label: "YaZaNa" },
//     { value: "YaKhaDa", label: "YaKhaDa" },
//     { value: "SaMaNa", label: "SaMaNa" },
//     { value: "TaTaNa", label: "TaTaNa" },
//     { value: "HtaTaLa", label: "HtaTaLa" },
//     { value: "TaZaNa", label: "TaZaNa" },
//   ],
//   "5": [
//     { value: "AhYaTa", label: "AhYaTa" },
//     { value: "BaMaNa", label: "BaMaNa" },
//     { value: "BaTaLa", label: "BaTaLa" },
//     { value: "KhaOuTa", label: "KhaOuTa" },
//     { value: "KhaTaNa", label: "KhaTaNa" },
//     { value: "HaMaLa", label: "HaMaLa" },
//     { value: "AhTaNa", label: "AhTaNa" },
//     { value: "KaLaHta", label: "KaLaHta" },
//     { value: "KaLaWa", label: "KaLaWa" },
//     { value: "KaBaLa", label: "KaBaLa" },
//     { value: "KaNaNa", label: "KaNaNa" },
//     { value: "KaThaNa", label: "KaThaNa" },
//     { value: "KaLaTa", label: "KaLaTa" },
//     { value: "KhaOuNa", label: "KhaOuNa" },
//     { value: "KaLaNa", label: "KaLaNa" },
//     { value: "LaHaNa", label: "LaHaNa" },
//     { value: "LaYaNa", label: "LaYaNa" },
//     { value: "MaLaNa", label: "MaLaNa" },
//     { value: "MaKaNa", label: "MaKaNa" },
//     { value: "MaYaNa", label: "MaYaNa" },
//     { value: "MaMaNa", label: "MaMaNa" },
//     { value: "MaMaTa", label: "MaMaTa" },
//     { value: "NaYaNa", label: "NaYaNa" },
//     { value: "NgaZaNa", label: "NgaZaNa" },
//     { value: "PaLaNa", label: "PaLaNa" },
//     { value: "HpaPaNa", label: "HpaPaNa" },
//     { value: "PaLaBa", label: "PaLaBa" },
//     { value: "SaKaNa", label: "SaKaNa" },
//     { value: "SaLaKa", label: "SaLaKa" },
//     { value: "YaBaNa", label: "YaBaNa" },
//     { value: "DaPaYa", label: "DaPaYa" },
//     { value: "TaMaNa", label: "TaMaNa" },
//     { value: "TaSaNa", label: "TaSaNa" },
//     { value: "HtaKhaNa", label: "HtaKhaNa" },
//     { value: "WaLaNa", label: "WaLaNa" },
//     { value: "WaThaNa", label: "WaThaNa" },
//     { value: "YaOuNa", label: "YaOuNa" },
//     { value: "YaMaPa", label: "YaMaPa" },
//     { value: "KaMaNa", label: "KaMaNa" },
//     { value: "KhaPaNa", label: "KhaPaNa" },
//   ],
//   "6": [
//     { value: "BaPaNa", label: "BaPaNa" },
//     { value: "HtaWaNa", label: "HtaWaNa" },
//     { value: "KaLaAh", label: "KaLaAh" },
//     { value: "KaThaNa", label: "KaThaNa" },
//     { value: "KaSaNa", label: "KaSaNa" },
//     { value: "LaLaNa", label: "LaLaNa" },
//     { value: "MaMaNa", label: "MaMaNa" },
//     { value: "PaLaNa", label: "PaLaNa" },
//     { value: "TaThaYa", label: "TaThaYa" },
//     { value: "ThaYaKha", label: "ThaYaKha" },
//   ],
//   "7": [
//     { value: "BAGO", label: "BAGO" },
//     { value: "PYAY", label: "PYAY" },
//     { value: "THAYARWADY", label: "THAYARWADY" },
//     { value: "TAUNGOO", label: "TAUNGOO" },
//     { value: "KYAUKTAGA", label: "KYAUKTAGA" },
//     { value: "WAW", label: "WAW" },
//     { value: "NATTALIN", label: "NATTALIN" },
//     { value: "ZIGON", label: "ZIGON" },
//     { value: "OKPHO", label: "OKPHO" },
//     { value: "PAUKKAUNG", label: "PAUKKAUNG" },
//     { value: "PHYU", label: "PHYU" },
//     { value: "SHWEGYIN", label: "SHWEGYIN" },
//     { value: "THANATPIN", label: "THANATPIN" },
//     { value: "YEDASHE", label: "YEDASHE" },
//   ],
//   "8": [
//     { value: "MAGWAY", label: "MAGWAY" },
//     { value: "PAKOKKU", label: "PAKOKKU" },
//     { value: "YENANGYAUNG", label: "YENANGYAUNG" },
//     { value: "GANGAW", label: "GANGAW" },
//     { value: "MYAING", label: "MYAING" },
//     { value: "CHAUK", label: "CHAUK" },
//     { value: "MINBU", label: "MINBU" },
//     { value: "SALIN", label: "SALIN" },
//     { value: "SEIKPYU", label: "SEIKPYU" },
//     { value: "SIDOKTAYA", label: "SIDOKTAYA" },
//     { value: "NGAPE", label: "NGAPE" },
//     { value: "PYAY PON", label: "PYAY PON" },
//     { value: "PWINBYU", label: "PWINBYU" },
//     { value: "TAUNGDWINGYI", label: "TAUNGDWINGYI" },
//     { value: "THAYET", label: "THAYET" },
//     { value: "AUNGLAN", label: "AUNGLAN" },
//     { value: "KAMA", label: "KAMA" },
//     { value: "MYOTHIT", label: "MYOTHIT" },
//     { value: "SINBAUNGWE", label: "SINBAUNGWE" },
//   ],
//   "9": [
//     { value: "CHANAYETHARZAN", label: "CHANAYETHARZAN" },
//     { value: "CHANMYATHAZI", label: "CHANMYATHAZI" },
//     { value: "MAHAAUNGMYE", label: "MAHAAUNGMYE" },
//     { value: "PYIGYITAGUN", label: "PYIGYITAGUN" },
//     { value: "AMARAPURA", label: "AMARAPURA" },
//     { value: "PATHEINGYI", label: "PATHEINGYI" },
//     { value: "MYINGYAN", label: "MYINGYAN" },
//     { value: "MEIKTILA", label: "MEIKTILA" },
//     { value: "KYAUKSE", label: "KYAUKSE" },
//     { value: "NGATHAYAUK", label: "NGATHAYAUK" },
//     { value: "MADAYA", label: "MADAYA" },
//     { value: "SINDAE", label: "SINDAE" },
//     { value: "TAUNGTHA", label: "TAUNGTHA" },
//     { value: "WUNDWIN", label: "WUNDWIN" },
//     { value: "THABEIKKYIN", label: "THABEIKKYIN" },
//     { value: "SINGU", label: "SINGU" },
//     { value: "MOGOK", label: "MOGOK" },
//   ],
//   "10": [
//     { value: "MAWLAMYINE", label: "MAWLAMYINE" },
//     { value: "THATON", label: "THATON" },
//     { value: "YE", label: "YE" },
//     { value: "CHAWNSON", label: "CHAWNSON" },
//     { value: "KYAIKMAYAW", label: "KYAIKMAYAW" },
//     { value: "MUDON", label: "MUDON" },
//     { value: "PAUNG", label: "PAUNG" },
//   ],
//   "11": [
//     { value: "SITTWE", label: "SITTWE" },
//     { value: "MRAUK-U", label: "MRAUK-U" },
//     { value: "THANDWE", label: "THANDWE" },
//     { value: "MAUNGDAW", label: "MAUNGDAW" },
//     { value: "BUTHIDAUNG", label: "BUTHIDAUNG" },
//     { value: "KYAUKTAW", label: "KYAUKTAW" },
//     { value: "MYEBON", label: "MYEBON" },
//     { value: "MINBYA", label: "MINBYA" },
//     { value: "PONNAGYUN", label: "PONNAGYUN" },
//     { value: "RATHEDAUNG", label: "RATHEDAUNG" },
//     { value: "AN", label: "AN" },
//     { value: "GWA", label: "GWA" },
//     { value: "TAUNGGUP", label: "TAUNGGUP" },
//     { value: "MANAUNG", label: "MANAUNG" },
//     { value: "KYAUKPHYU", label: "KYAUKPHYU" },
//     { value: "RAMREE", label: "RAMREE" },
//   ],
//   "12": [
//     { value: "KAMAYUT", label: "KAMAYUT" },
//     { value: "MAYANGONE", label: "MAYANGONE" },
//     { value: "HLAINGTHARYAR", label: "HLAINGTHARYAR" },
//     { value: "BOTAHTAUNG", label: "BOTAHTAUNG" },
//     { value: "DAGON", label: "DAGON" },
//     { value: "YANKIN", label: "YANKIN" },
//     { value: "SANCHAUNG", label: "SANCHAUNG" },
//     { value: "THINGANGYUN", label: "THINGANGYUN" },
//     { value: "HLAING", label: "HLAING" },
//     { value: "PAZUNDAUNG", label: "PAZUNDAUNG" },
//     { value: "KYAUKTADA", label: "KYAUKTADA" },
//     { value: "LANMADAW", label: "LANMADAW" },
//     { value: "LATHA", label: "LATHA" },
//     { value: "PABEDAN", label: "PABEDAN" },
//     { value: "SEIKKAN", label: "SEIKKAN" },
//     { value: "AHLONE", label: "AHLONE" },
//     { value: "BALAHAN", label: "BALAHAN" },
//     { value: "DAW PON", label: "DAW PON" },
//     { value: "INSEIN", label: "INSEIN" },
//     { value: "MINGALAR TAUNGNYUNT", label: "MINGALAR TAUNGNYUNT" },
//     { value: "MINGALADON", label: "MINGALADON" },
//     { value: "SHWEPYITHAR", label: "SHWEPYITHAR" },
//     { value: "NORTH OKKALAPA", label: "NORTH OKKALAPA" },
//     { value: "SOUTH OKKALAPA", label: "SOUTH OKKALAPA" },
//     { value: "TAMWE", label: "TAMWE" },
//     { value: "THAKEAYTA", label: "THAKEAYTA" },
//     { value: "DAKADA", label: "DAKADA" },
//     { value: "SEIKGYIKANAUNGTO", label: "SEIKGYIKANAUNGTO" },
//     { value: "KOKKOKAN", label: "KOKKOKAN" },
//     { value: "KUNGYANGON", label: "KUNGYANGON" },
//     { value: "KHAYAN", label: "KHAYAN" },
//     { value: "THONGWA", label: "THONGWA" },
//     { value: "TWANTAY", label: "TWANTAY" },
//     { value: "KUNCHAN", label: "KUNCHAN" },
//     { value: "KAWA", label: "KAWA" },
//     { value: "TANLIN", label: "TANLIN" },
//     { value: "SYRIAM", label: "SYRIAM" },
//   ],
//   "13": [
//     { value: "TAUNGGYI", label: "TAUNGGYI" },
//     { value: "LASHIO", label: "LASHIO" },
//     { value: "KYAINGTONG", label: "KYAINGTONG" },
//     { value: "HOPONG", label: "HOPONG" },
//     { value: "MUSE", label: "MUSE" },
//     { value: "KALAW", label: "KALAW" },
//     { value: "PINDAYA", label: "PINDAYA" },
//     { value: "YAWNGHWE", label: "YAWNGHWE" },
//     { value: "NAUNGCHO", label: "NAUNGCHO" },
//     { value: "KYAUKME", label: "KYAUKME" },
//     { value: "HSIPAW", label: "HSIPAW" },
//     { value: "NAMHSAN", label: "NAMHSAN" },
//     { value: "MONG MIT", label: "MONG MIT" },
//     { value: "MONG TON", label: "MONG TON" },
//     { value: "MONG HPAK", label: "MONG HPAK" },
//   ],
//   "14": [
//     { value: "PATHEIN", label: "PATHEIN" },
//     { value: "HINTHADA", label: "HINTHADA" },
//     { value: "MYAUNGMYA", label: "MYAUNGMYA" },
//     { value: "LABUTTA", label: "LABUTTA" },
//     { value: "PYAPON", label: "PYAPON" },
//     { value: "BOGALE", label: "BOGALE" },
//     { value: "KANGYIDAUNT", label: "KANGYIDAUNT" },
//     { value: "NGAPUDAW", label: "NGAPUDAW" },
//     { value: "DEDAYE", label: "DEDAYE" },
//     { value: "KYAUNGLAT", label: "KYAUNGLAT" },
//     { value: "LAPUTTA", label: "LAPUTTA" },
//     { value: "MAUBIN", label: "MAUBIN" },
//     { value: "EINME", label: "EINME" },
//     { value: "DANUBYU", label: "DANUBYU" },
//     { value: "ZALUN", label: "ZALUN" },
//     { value: "YARPYAY", label: "YARPYAY" },
//   ],
// };

// const CITIZENSHIP_OPTIONS = [
//   { value: "N", label: "N (National)" },
//   { value: "E", label: "E (Associate)" },
//   { value: "P", label: "P (Naturalized)" },
//   { value: "F", label: "F (Foreigner)" },
// ];

// interface NrcInputProps {
//   value: string;
//   onChange: (fullNrc: string) => void;
//   error?: string;
//   required?: boolean;
// }

// const NrcInput: React.FC<NrcInputProps> = ({
//   value,
//   onChange,
//   error,
//   required = false,
// }) => {
//   // Parse initial value if exists
//   const parseNrc = (nrc: string) => {
//     if (!nrc) return { region: "", township: "", citizenship: "", serial: "" };
//     const parts = nrc.split("/");
//     if (parts.length >= 4) {
//       return {
//         region: parts[0],
//         township: parts[1],
//         citizenship: parts[2],
//         serial: parts[3],
//       };
//     }
//     return { region: "", township: "", citizenship: "", serial: "" };
//   };

//   const [selectedRegion, setSelectedRegion] = useState("");
//   const [selectedTownship, setSelectedTownship] = useState("");
//   const [selectedCitizenship, setSelectedCitizenship] = useState("");
//   const [serialNumber, setSerialNumber] = useState("");
//   const [townshipOptions, setTownshipOptions] = useState<
//     Array<{ value: string; label: string }>
//   >([]);

//   // Initialize from props
//   useEffect(() => {
//     const parsed = parseNrc(value);
//     if (parsed.region) setSelectedRegion(parsed.region);
//     if (parsed.township) setSelectedTownship(parsed.township);
//     if (parsed.citizenship) setSelectedCitizenship(parsed.citizenship);
//     if (parsed.serial) setSerialNumber(parsed.serial);
//   }, [value]);

//   // Update township options when region changes
//   useEffect(() => {
//     if (selectedRegion && TOWNSHIPS_BY_REGION[selectedRegion]) {
//       setTownshipOptions(TOWNSHIPS_BY_REGION[selectedRegion]);
//     } else {
//       setTownshipOptions([]);
//     }
//     setSelectedTownship("");
//   }, [selectedRegion]);

//   // Combine all parts and call onChange
//   const updateFullNrc = (
//     region: string,
//     township: string,
//     citizenship: string,
//     serial: string,
//   ) => {
//     const fullNrc = [region, township, citizenship, serial]
//       .filter(Boolean)
//       .join("/");
//     onChange(fullNrc);
//   };

//   const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     const region = e.target.value;
//     setSelectedRegion(region);
//     updateFullNrc(region, selectedTownship, selectedCitizenship, serialNumber);
//   };

//   const handleTownshipChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     const township = e.target.value;
//     setSelectedTownship(township);
//     updateFullNrc(selectedRegion, township, selectedCitizenship, serialNumber);
//   };

//   const handleCitizenshipChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     const citizenship = e.target.value;
//     setSelectedCitizenship(citizenship);
//     updateFullNrc(selectedRegion, selectedTownship, citizenship, serialNumber);
//   };

//   const handleSerialChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     let serial = e.target.value;
//     // Only allow numbers, max 6 digits
//     serial = serial.replace(/[^0-9]/g, "").slice(0, 6);
//     setSerialNumber(serial);
//     updateFullNrc(
//       selectedRegion,
//       selectedTownship,
//       selectedCitizenship,
//       serial,
//     );
//   };

//   return (
//     <div className="mb-4">
//       <label className="block text-sm font-medium text-gray-700 mb-1">
//         NRC Number {required && <span className="text-red-500">*</span>}
//       </label>
//       <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
//         {/* State/Region Number (1-14) */}
//         <div>
//           <select
//             value={selectedRegion}
//             onChange={handleRegionChange}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           >
//             <option value="">State/Region</option>
//             {REGIONS.map((region) => (
//               <option key={region.value} value={region.value}>
//                 {region.label} - {region.name}
//               </option>
//             ))}
//           </select>
//         </div>

//         {/* Township Code */}
//         <div>
//           <select
//             value={selectedTownship}
//             onChange={handleTownshipChange}
//             disabled={!selectedRegion}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent disabled:bg-gray-100"
//           >
//             <option value="">Township</option>
//             {townshipOptions.map((township) => (
//               <option key={township.value} value={township.value}>
//                 {township.label}
//               </option>
//             ))}
//           </select>
//         </div>

//         {/* Citizenship Type */}
//         <div>
//           <select
//             value={selectedCitizenship}
//             onChange={handleCitizenshipChange}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           >
//             <option value="">Citizen Type</option>
//             {CITIZENSHIP_OPTIONS.map((option) => (
//               <option key={option.value} value={option.value}>
//                 {option.label}
//               </option>
//             ))}
//           </select>
//         </div>

//         {/* Serial Number (6 digits) */}
//         <div>
//           <input
//             type="text"
//             value={serialNumber}
//             onChange={handleSerialChange}
//             placeholder="000000"
//             maxLength={6}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           />
//         </div>
//       </div>
//       <p className="text-xs text-gray-400 mt-1">
//         Format: State/Region / Township / Citizen Type / Serial Number (e.g.,
//         12/KAMAYUT/N/001234)
//       </p>
//       {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
//     </div>
//   );
// };

// export default NrcInput;

// components/NrcInput.tsx
// import React, { useState, useEffect } from "react";

// // State/Region Data (1-14) - Show only number
// const REGIONS = [
//   { value: "1", label: "1", name: "Kachin State" },
//   { value: "2", label: "2", name: "Kayah State" },
//   { value: "3", label: "3", name: "Kayin State" },
//   { value: "4", label: "4", name: "Chin State" },
//   { value: "5", label: "5", name: "Sagaing Region" },
//   { value: "6", label: "6", name: "Tanintharyi Region" },
//   { value: "7", label: "7", name: "Bago Region" },
//   { value: "8", label: "8", name: "Magway Region" },
//   { value: "9", label: "9", name: "Mandalay Region" },
//   { value: "10", label: "10", name: "Mon State" },
//   { value: "11", label: "11", name: "Rakhine State" },
//   { value: "12", label: "12", name: "Yangon Region" },
//   { value: "13", label: "13", name: "Shan State" },
//   { value: "14", label: "14", name: "Ayeyarwady Region" },
// ];

// // ✅ Township Codes - SHORT NAMES ONLY (အတိုကောက်စာလုံးများ)
// const TOWNSHIPS_BY_REGION: Record<
//   string,
//   Array<{ value: string; label: string }>
// > = {
//   "1": [
//     { value: "AHGAYA", label: "AHGAYA" },
//     { value: "BAMANA", label: "BAMANA" },
//     { value: "DAHPAYA", label: "DAHPAYA" },
//     { value: "HAPANA", label: "HAPANA" },
//     { value: "HPAKANA", label: "HPAKANA" },
//     { value: "KAHAPANA", label: "KAHAPANA" },
//     { value: "KAMATA", label: "KAMATA" },
//     { value: "KAPATA", label: "KAPATA" },
//     { value: "KHALAHPA", label: "KHALAHPA" },
//     { value: "LAGANA", label: "LAGANA" },
//     { value: "MAKANA", label: "MAKANA" },
//     { value: "MAKATA", label: "MAKATA" },
//     { value: "MAKHABA", label: "MAKHABA" },
//     { value: "MALANA", label: "MALANA" },
//     { value: "MAMANA", label: "MAMANA" },
//     { value: "MANYANA", label: "MANYANA" },
//     { value: "MASANA", label: "MASANA" },
//     { value: "NAMANA", label: "NAMANA" },
//     { value: "PANADA", label: "PANADA" },
//     { value: "PATAH", label: "PATAH" },
//     { value: "PAWANA", label: "PAWANA" },
//     { value: "SABANA", label: "SABANA" },
//     { value: "SADANA", label: "SADANA" },
//     { value: "SAPAYA", label: "SAPAYA" },
//     { value: "TANANA", label: "TANANA" },
//     { value: "TASALA", label: "TASALA" },
//     { value: "WAMANA", label: "WAMANA" },
//     { value: "YABAYA", label: "YABAYA" },
//     { value: "YAKANA", label: "YAKANA" },
//   ],
//   "2": [
//     { value: "BALAKHAY", label: "BALAKHAY" },
//     { value: "DAMASA", label: "DAMASA" },
//     { value: "HPASANA", label: "HPASANA" },
//     { value: "HPAYASA", label: "HPAYASA" },
//     { value: "LAKANA", label: "LAKANA" },
//     { value: "MASANA", label: "MASANA" },
//     { value: "YATANA", label: "YATANA" },
//     { value: "YATHANA", label: "YATHANA" },
//   ],
//   "3": [
//     { value: "BAHANA", label: "BAHANA" },
//     { value: "BAGALA", label: "BAGALA" },
//     { value: "BATHASA", label: "BATHASA" },
//     { value: "HPAPANA", label: "HPAPANA" },
//     { value: "KADANA", label: "KADANA" },
//     { value: "KADATA", label: "KADATA" },
//     { value: "KAKAYA", label: "KAKAYA" },
//     { value: "KAMAMA", label: "KAMAMA" },
//     { value: "KASAKA", label: "KASAKA" },
//     { value: "LABANA", label: "LABANA" },
//     { value: "LATHANA", label: "LATHANA" },
//     { value: "MAWATA", label: "MAWATA" },
//     { value: "PAKANA", label: "PAKANA" },
//     { value: "SAKALA", label: "SAKALA" },
//     { value: "THATAKA", label: "THATAKA" },
//     { value: "THATANA", label: "THATANA" },
//     { value: "WALAMA", label: "WALAMA" },
//     { value: "YAYATHA", label: "YAYATHA" },
//   ],
//   "4": [
//     { value: "HAKHANA", label: "HAKHANA" },
//     { value: "HPALANA", label: "HPALANA" },
//     { value: "HTATALA", label: "HTATALA" },
//     { value: "KAKHANA", label: "KAKHANA" },
//     { value: "KAPALA", label: "KAPALA" },
//     { value: "MATANA", label: "MATANA" },
//     { value: "MATAPA", label: "MATAPA" },
//     { value: "PALAWA", label: "PALAWA" },
//     { value: "SAMANA", label: "SAMANA" },
//     { value: "TATANA", label: "TATANA" },
//     { value: "TAZANA", label: "TAZANA" },
//     { value: "YAKHADA", label: "YAKHADA" },
//     { value: "YAZANA", label: "YAZANA" },
//   ],
//   "5": [
//     { value: "AHYATA", label: "AHYATA" },
//     { value: "AHTANA", label: "AHTANA" },
//     { value: "BAMANA", label: "BAMANA" },
//     { value: "BATALA", label: "BATALA" },
//     { value: "DAPAYA", label: "DAPAYA" },
//     { value: "HAMALA", label: "HAMALA" },
//     { value: "HPAPANA", label: "HPAPANA" },
//     { value: "HTAKHANA", label: "HTAKHANA" },
//     { value: "KABALA", label: "KABALA" },
//     { value: "KALANA", label: "KALANA" },
//     { value: "KALAHTA", label: "KALAHTA" },
//     { value: "KALATA", label: "KALATA" },
//     { value: "KALAWA", label: "KALAWA" },
//     { value: "KAMANA", label: "KAMANA" },
//     { value: "KANANA", label: "KANANA" },
//     { value: "KATHANA", label: "KATHANA" },
//     { value: "KHAPANA", label: "KHAPANA" },
//     { value: "KHATANA", label: "KHATANA" },
//     { value: "KHAUNA", label: "KHAUNA" },
//     { value: "KHAUTA", label: "KHAUTA" },
//     { value: "LAHANA", label: "LAHANA" },
//     { value: "LAYANA", label: "LAYANA" },
//     { value: "MAKANA", label: "MAKANA" },
//     { value: "MALANA", label: "MALANA" },
//     { value: "MAMANA", label: "MAMANA" },
//     { value: "MAMATA", label: "MAMATA" },
//     { value: "MAYANA", label: "MAYANA" },
//     { value: "NAYANA", label: "NAYANA" },
//     { value: "NGAZANA", label: "NGAZANA" },
//     { value: "PALABA", label: "PALABA" },
//     { value: "PALANA", label: "PALANA" },
//     { value: "SAKANA", label: "SAKANA" },
//     { value: "SALAKA", label: "SALAKA" },
//     { value: "TAMANA", label: "TAMANA" },
//     { value: "TASANA", label: "TASANA" },
//     { value: "WALANA", label: "WALANA" },
//     { value: "WATHANA", label: "WATHANA" },
//     { value: "YABANA", label: "YABANA" },
//     { value: "YAMAPA", label: "YAMAPA" },
//     { value: "YAOUNA", label: "YAOUNA" },
//   ],
//   "6": [
//     { value: "BAPANA", label: "BAPANA" },
//     { value: "HTAWANA", label: "HTAWANA" },
//     { value: "KALAAH", label: "KALAAH" },
//     { value: "KASANA", label: "KASANA" },
//     { value: "KATHANA", label: "KATHANA" },
//     { value: "LALANA", label: "LALANA" },
//     { value: "MAGANA", label: "MAGANA" },
//     { value: "MAMANA", label: "MAMANA" },
//     { value: "MAANANA", label: "MAANANA" },
//     { value: "PAKANA", label: "PAKANA" },
//     { value: "PALANA", label: "PALANA" },
//     { value: "TATHAYA", label: "TATHAYA" },
//     { value: "THAYAKHA", label: "THAYAKHA" },
//     { value: "YASANA", label: "YASANA" },
//   ],
//   "7": [
//     { value: "AHHPANA", label: "AHHPANA" },
//     { value: "AHTANA", label: "AHTANA" },
//     { value: "HPAKANA", label: "HPAKANA" },
//     { value: "HPAMANA", label: "HPAMANA" },
//     { value: "HTATAPA", label: "HTATAPA" },
//     { value: "MANANA", label: "MANANA" },
//     { value: "MANYANA", label: "MANYANA" },
//     { value: "NATALA", label: "NATALA" },
//     { value: "NYALAPA", label: "NYALAPA" },
//     { value: "PAKHANA", label: "PAKHANA" },
//     { value: "PAKHATA", label: "PAKHATA" },
//     { value: "PAMANA", label: "PAMANA" },
//     { value: "PANAKA", label: "PANAKA" },
//     { value: "PATANA", label: "PATANA" },
//     { value: "PATASA", label: "PATASA" },
//     { value: "PATATA", label: "PATATA" },
//     { value: "TANGANA", label: "TANGANA" },
//     { value: "THAKANA", label: "THAKANA" },
//     { value: "THANAPA", label: "THANAPA" },
//     { value: "THASANA", label: "THASANA" },
//     { value: "THAWATA", label: "THAWATA" },
//     { value: "WAMANA", label: "WAMANA" },
//     { value: "YAKANA", label: "YAKANA" },
//     { value: "YATANA", label: "YATANA" },
//     { value: "YATAYA", label: "YATAYA" },
//     { value: "ZAKANA", label: "ZAKANA" },
//   ],
//   "8": [
//     { value: "AHLANA", label: "AHLANA" },
//     { value: "GAGANA", label: "GAGANA" },
//     { value: "HTALANA", label: "HTALANA" },
//     { value: "KAHTANA", label: "KAHTANA" },
//     { value: "KAMANA", label: "KAMANA" },
//     { value: "KHAMANA", label: "KHAMANA" },
//     { value: "MABANA", label: "MABANA" },
//     { value: "MAHTANA", label: "MAHTANA" },
//     { value: "MAKANA", label: "MAKANA" },
//     { value: "MALANA", label: "MALANA" },
//     { value: "MAMANA", label: "MAMANA" },
//     { value: "MATANA", label: "MATANA" },
//     { value: "MATHANA", label: "MATHANA" },
//     { value: "NAMANA", label: "NAMANA" },
//     { value: "NGAHPANA", label: "NGAHPANA" },
//     { value: "PAKHAKA", label: "PAKHAKA" },
//     { value: "PAHPANA", label: "PAHPANA" },
//     { value: "PAMANA", label: "PAMANA" },
//     { value: "SALANA", label: "SALANA" },
//     { value: "SAMANA", label: "SAMANA" },
//     { value: "SAPAWA", label: "SAPAWA" },
//     { value: "SATAYA", label: "SATAYA" },
//     { value: "SAHPANA", label: "SAHPANA" },
//     { value: "TATAKA", label: "TATAKA" },
//     { value: "THAYANA", label: "THAYANA" },
//     { value: "YANAKHA", label: "YANAKHA" },
//     { value: "YASAKA", label: "YASAKA" },
//   ],
//   "9": [
//     { value: "AHMAYA", label: "AHMAYA" },
//     { value: "AHMAZA", label: "AHMAZA" },
//     { value: "CHATHANA", label: "CHATHANA" },
//     { value: "DAKHATHA", label: "DAKHATHA" },
//     { value: "KAPATA", label: "KAPATA" },
//     { value: "KASANA", label: "KASANA" },
//     { value: "KHAMASA", label: "KHAMASA" },
//     { value: "MAHAMA", label: "MAHAMA" },
//     { value: "MAHTALA", label: "MAHTALA" },
//     { value: "MALANA", label: "MALANA" },
//     { value: "MAMANA", label: "MAMANA" },
//     { value: "MATAYA", label: "MATAYA" },
//     { value: "PAOULA", label: "PAOULA" },
//     { value: "TAKATA", label: "TAKATA" },
//     { value: "TATHANA", label: "TATHANA" },
//     { value: "TATAOU", label: "TATAOU" },
//     { value: "THASANA", label: "THASANA" },
//     { value: "WATANA", label: "WATANA" },
//     { value: "YAMATHA", label: "YAMATHA" },
//   ],
//   "10": [
//     { value: "BAMANA", label: "BAMANA" },
//     { value: "CHAZANA", label: "CHAZANA" },
//     { value: "KATAHNA", label: "KATAHNA" },
//     { value: "KAMANA", label: "KAMANA" },
//     { value: "KAMAWA", label: "KAMAWA" },
//     { value: "LAHANA", label: "LAHANA" },
//     { value: "MAHANA", label: "MAHANA" },
//     { value: "MUDANA", label: "MUDANA" },
//     { value: "PAUNG", label: "PAUNG" },
//     { value: "THABAYA", label: "THABAYA" },
//     { value: "THATANA", label: "THATANA" },
//     { value: "YAMANA", label: "YAMANA" },
//   ],
//   "11": [
//     { value: "AHNA", label: "AHNA" },
//     { value: "GAKANA", label: "GAKANA" },
//     { value: "KAPHANA", label: "KAPHANA" },
//     { value: "KATANA", label: "KATANA" },
//     { value: "MAANANA", label: "MAANANA" },
//     { value: "MAANA", label: "MAANA" },
//     { value: "MANAANA", label: "MANAANA" },
//     { value: "MATANA", label: "MATANA" },
//     { value: "MUHANA", label: "MUHANA" },
//     { value: "PANAKA", label: "PANAKA" },
//     { value: "PATANA", label: "PATANA" },
//     { value: "RATANA", label: "RATANA" },
//     { value: "RATHATA", label: "RATHATA" },
//     { value: "SATANA", label: "SATANA" },
//     { value: "TAKANA", label: "TAKANA" },
//     { value: "THATANA", label: "THATANA" },
//   ],
//   "12": [
//     { value: "AHLANA", label: "AHLANA" },
//     { value: "BAHANA", label: "BAHANA" },
//     { value: "BATATA", label: "BATATA" },
//     { value: "DAKHANA", label: "DAKHANA" },
//     { value: "DAGATA", label: "DAGATA" },
//     { value: "DAGANA", label: "DAGANA" },
//     { value: "DAGASA", label: "DAGASA" },
//     { value: "ISANA", label: "ISANA" },
//     { value: "KAMANA", label: "KAMANA" },
//     { value: "KAMAYA", label: "KAMAYA" },
//     { value: "KYATA", label: "KYATA" },
//     { value: "KYATADA", label: "KYATADA" },
//     { value: "LAKANA", label: "LAKANA" },
//     { value: "LAMANA", label: "LAMANA" },
//     { value: "LAMATA", label: "LAMATA" },
//     { value: "LATHANA", label: "LATHANA" },
//     { value: "MAYAKA", label: "MAYAKA" },
//     { value: "MAGADA", label: "MAGADA" },
//     { value: "MAGATA", label: "MAGATA" },
//     { value: "OKALA", label: "OKALA" },
//     { value: "OKATA", label: "OKATA" },
//     { value: "PABATA", label: "PABATA" },
//     { value: "PAZADA", label: "PAZADA" },
//     { value: "SAKANA", label: "SAKANA" },
//     { value: "SACHAUNG", label: "SACHAUNG" },
//     { value: "TAKANA", label: "TAKANA" },
//     { value: "TAMANA", label: "TAMANA" },
//     { value: "THAKATA", label: "THAKATA" },
//     { value: "YAKANA", label: "YAKANA" },
//   ],
//   "13": [
//     { value: "HAPANA", label: "HAPANA" },
//     { value: "HAPATA", label: "HAPATA" },
//     { value: "HATANA", label: "HATANA" },
//     { value: "KALAHPA", label: "KALAHPA" },
//     { value: "KHAMANA", label: "KHAMANA" },
//     { value: "KHAYAHA", label: "KHAYAHA" },
//     { value: "KOKANA", label: "KOKANA" },
//     { value: "LAKANA", label: "LAKANA" },
//     { value: "MAKANA", label: "MAKANA" },
//     { value: "MATANA", label: "MATANA" },
//     { value: "NAKHANA", label: "NAKHANA" },
//     { value: "NASANA", label: "NASANA" },
//     { value: "PAHANA", label: "PAHANA" },
//     { value: "SAHPANA", label: "SAHPANA" },
//     { value: "SASANA", label: "SASANA" },
//     { value: "TACHANA", label: "TACHANA" },
//     { value: "THANANA", label: "THANANA" },
//     { value: "THAPANA", label: "THAPANA" },
//     { value: "YASANA", label: "YASANA" },
//   ],
//   "14": [
//     { value: "BOGALA", label: "BOGALA" },
//     { value: "DANAPA", label: "DANAPA" },
//     { value: "DEDAYA", label: "DEDAYA" },
//     { value: "EINMAY", label: "EINMAY" },
//     { value: "HATANA", label: "HATANA" },
//     { value: "HINTHA", label: "HINTHA" },
//     { value: "KANATA", label: "KANATA" },
//     { value: "KANGYI", label: "KANGYI" },
//     { value: "KATANA", label: "KATANA" },
//     { value: "KYAUNG", label: "KYAUNG" },
//     { value: "LABUTA", label: "LABUTA" },
//     { value: "LAPUTA", label: "LAPUTA" },
//     { value: "MAHANA", label: "MAHANA" },
//     { value: "MAUBAN", label: "MAUBAN" },
//     { value: "MAYA", label: "MAYA" },
//     { value: "MYANA", label: "MYANA" },
//     { value: "MYAUNG", label: "MYAUNG" },
//     { value: "NGAPUD", label: "NGAPUD" },
//     { value: "PATANA", label: "PATANA" },
//     { value: "PYAPON", label: "PYAPON" },
//     { value: "THABA", label: "THABA" },
//     { value: "THANAB", label: "THANAB" },
//     { value: "YAPYAY", label: "YAPYAY" },
//     { value: "ZALANA", label: "ZALANA" },
//   ],
// };
// // ✅ Citizenship Options - Short codes only
// const CITIZENSHIP_OPTIONS = [
//   { value: "(N)", label: "(N)" },
//   { value: "(E)", label: "(E)" },
//   { value: "(P)", label: "(P)" },
//   { value: "(F)", label: "(F)" },
// ];

// interface NrcInputProps {
//   value: string;
//   onChange: (fullNrc: string) => void;
//   error?: string;
//   required?: boolean;
// }

// const NrcInput: React.FC<NrcInputProps> = ({
//   value,
//   onChange,
//   error,
//   required = false,
// }) => {
//   const parseNrc = (nrc: string) => {
//     if (!nrc) return { region: "", township: "", citizenship: "", serial: "" };
//     const parts = nrc.split("/");
//     if (parts.length >= 4) {
//       return {
//         region: parts[0],
//         township: parts[1],
//         citizenship: parts[2],
//         serial: parts[3],
//       };
//     }
//     return { region: "", township: "", citizenship: "", serial: "" };
//   };

//   const [selectedRegion, setSelectedRegion] = useState("");
//   const [selectedTownship, setSelectedTownship] = useState("");
//   const [selectedCitizenship, setSelectedCitizenship] = useState("");
//   const [serialNumber, setSerialNumber] = useState("");
//   const [townshipOptions, setTownshipOptions] = useState<
//     Array<{ value: string; label: string }>
//   >([]);

//   const [isAutoFilling, setIsAutoFilling] = useState(false);
//   const [forceRender, setForceRender] = useState(0);

//   // ✅ Fix: Parse value and update all states
//   useEffect(() => {
//     if (value) {
//       const parsed = parseNrc(value);
//       console.log("🔄 NrcInput - Parsing value:", value, "→", parsed);

//       if (parsed.region) {
//         setIsAutoFilling(true);
//         setSelectedRegion(parsed.region);
//       }
//       if (parsed.citizenship) {
//         setSelectedCitizenship(parsed.citizenship);
//       }
//       if (parsed.serial) {
//         setSerialNumber(parsed.serial);
//       }

//       // ✅ Critical: Set township after a tiny delay to ensure region is set first
//       if (parsed.township) {
//         setTimeout(() => {
//           console.log("🏘️ Setting township after region:", parsed.township);
//           setSelectedTownship(parsed.township);
//           setForceRender((prev) => prev + 1); // Force re-render
//         }, 50);
//       }

//       setTimeout(() => setIsAutoFilling(false), 200);
//     } else {
//       setSelectedRegion("");
//       setSelectedTownship("");
//       setSelectedCitizenship("");
//       setSerialNumber("");
//     }
//   }, [value]);

//   // ✅ Load township options when region changes
//   useEffect(() => {
//     if (selectedRegion && TOWNSHIPS_BY_REGION[selectedRegion]) {
//       console.log("📍 Loading townships for region:", selectedRegion);
//       setTownshipOptions(TOWNSHIPS_BY_REGION[selectedRegion]);
//     } else {
//       setTownshipOptions([]);
//     }
//   }, [selectedRegion]);

//   // ✅ Verify and force township selection after options are loaded
//   useEffect(() => {
//     if (selectedTownship && townshipOptions.length > 0) {
//       const townshipExists = townshipOptions.some(
//         (t) => t.value === selectedTownship,
//       );
//       console.log(
//         "🔍 Verifying township:",
//         selectedTownship,
//         "Exists:",
//         townshipExists,
//       );

//       if (townshipExists) {
//         console.log("✅ Keeping township:", selectedTownship);
//         // ✅ Force select to show correct value
//         setForceRender((prev) => prev + 1);
//       } else {
//         console.warn("⚠️ Township not found, resetting");
//         setSelectedTownship("");
//       }
//     }
//   }, [townshipOptions, selectedTownship]);

//   const updateFullNrc = (
//     region: string,
//     township: string,
//     citizenship: string,
//     serial: string,
//   ) => {
//     const fullNrc = [region, township, citizenship, serial]
//       .filter(Boolean)
//       .join("/");
//     onChange(fullNrc);
//   };

//   const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     const region = e.target.value;
//     setSelectedRegion(region);
//     setSelectedTownship("");
//     updateFullNrc(region, "", selectedCitizenship, serialNumber);
//   };

//   const handleTownshipChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     const township = e.target.value;
//     setSelectedTownship(township);
//     updateFullNrc(selectedRegion, township, selectedCitizenship, serialNumber);
//   };

//   const handleCitizenshipChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     const citizenship = e.target.value;
//     setSelectedCitizenship(citizenship);
//     updateFullNrc(selectedRegion, selectedTownship, citizenship, serialNumber);
//   };

//   const handleSerialChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     let serial = e.target.value;
//     serial = serial.replace(/[^0-9]/g, "").slice(0, 6);
//     setSerialNumber(serial);
//     updateFullNrc(
//       selectedRegion,
//       selectedTownship,
//       selectedCitizenship,
//       serial,
//     );
//   };

//   return (
//     <div className="mb-4">
//       <label className="block text-sm font-medium text-gray-700 mb-1">
//         NRC Number {required && <span className="text-red-500">*</span>}
//       </label>
//       <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
//         <div>
//           <select
//             value={selectedRegion}
//             onChange={handleRegionChange}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           >
//             <option value="">State</option>
//             {REGIONS.map((region) => (
//               <option key={region.value} value={region.value}>
//                 {region.label}
//               </option>
//             ))}
//           </select>
//         </div>

//         {/* ✅ Township select with key for force re-render */}
//         <div key={`township-${forceRender}-${selectedTownship}`}>
//           <select
//             value={selectedTownship || ""}
//             onChange={handleTownshipChange}
//             disabled={!selectedRegion}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent disabled:bg-gray-100"
//           >
//             <option value="">Township</option>
//             {townshipOptions.map((township) => (
//               <option key={township.value} value={township.value}>
//                 {township.label}
//               </option>
//             ))}
//           </select>
//         </div>

//         <div>
//           <select
//             value={selectedCitizenship}
//             onChange={handleCitizenshipChange}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           >
//             <option value="">Citizen</option>
//             {CITIZENSHIP_OPTIONS.map((option) => (
//               <option key={option.value} value={option.value}>
//                 {option.label}
//               </option>
//             ))}
//           </select>
//         </div>

//         <div>
//           <input
//             type="text"
//             value={serialNumber}
//             onChange={handleSerialChange}
//             placeholder="000000"
//             maxLength={6}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           />
//         </div>
//       </div>
//       <p className="text-xs text-gray-400 mt-1">
//         Example: 12 / KAMAYUT / (N) / 001234
//       </p>
//       {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
//     </div>
//   );
// };

// export default NrcInput;

import React, { useState, useEffect } from "react";

// State/Region Data (1-14) - Show only number
const REGIONS = [
  { value: "1", label: "1", name: "Kachin State" },
  { value: "2", label: "2", name: "Kayah State" },
  { value: "3", label: "3", name: "Kayin State" },
  { value: "4", label: "4", name: "Chin State" },
  { value: "5", label: "5", name: "Sagaing Region" },
  { value: "6", label: "6", name: "Tanintharyi Region" },
  { value: "7", label: "7", name: "Bago Region" },
  { value: "8", label: "8", name: "Magway Region" },
  { value: "9", label: "9", name: "Mandalay Region" },
  { value: "10", label: "10", name: "Mon State" },
  { value: "11", label: "11", name: "Rakhine State" },
  { value: "12", label: "12", name: "Yangon Region" },
  { value: "13", label: "13", name: "Shan State" },
  { value: "14", label: "14", name: "Ayeyarwady Region" },
];

// ✅ Township Codes - SHORT NAMES ONLY
const TOWNSHIPS_BY_REGION: Record<
  string,
  Array<{ value: string; label: string }>
> = {
  "1": [
    { value: "AHGAYA", label: "AHGAYA" },
    { value: "BAMANA", label: "BAMANA" },
    { value: "DAHPAYA", label: "DAHPAYA" },
    { value: "HAPANA", label: "HAPANA" },
    { value: "HPAKANA", label: "HPAKANA" },
    { value: "KAHAPANA", label: "KAHAPANA" },
    { value: "KAMATA", label: "KAMATA" },
    { value: "KAPATA", label: "KAPATA" },
    { value: "KHALAHPA", label: "KHALAHPA" },
    { value: "LAGANA", label: "LAGANA" },
    { value: "MAKANA", label: "MAKANA" },
    { value: "MAKATA", label: "MAKATA" },
    { value: "MAKHABA", label: "MAKHABA" },
    { value: "MALANA", label: "MALANA" },
    { value: "MAMANA", label: "MAMANA" },
    { value: "MANYANA", label: "MANYANA" },
    { value: "MASANA", label: "MASANA" },
    { value: "NAMANA", label: "NAMANA" },
    { value: "PANADA", label: "PANADA" },
    { value: "PATAH", label: "PATAH" },
    { value: "PAWANA", label: "PAWANA" },
    { value: "SABANA", label: "SABANA" },
    { value: "SADANA", label: "SADANA" },
    { value: "SAPAYA", label: "SAPAYA" },
    { value: "TANANA", label: "TANANA" },
    { value: "TASALA", label: "TASALA" },
    { value: "WAMANA", label: "WAMANA" },
    { value: "YABAYA", label: "YABAYA" },
    { value: "YAKANA", label: "YAKANA" },
  ],
  "2": [
    { value: "BALAKHAY", label: "BALAKHAY" },
    { value: "DAMASA", label: "DAMASA" },
    { value: "HPASANA", label: "HPASANA" },
    { value: "HPAYASA", label: "HPAYASA" },
    { value: "LAKANA", label: "LAKANA" },
    { value: "MASANA", label: "MASANA" },
    { value: "YATANA", label: "YATANA" },
    { value: "YATHANA", label: "YATHANA" },
  ],
  "3": [
    { value: "BAHANA", label: "BAHANA" },
    { value: "BAGALA", label: "BAGALA" },
    { value: "BATHASA", label: "BATHASA" },
    { value: "HPAPANA", label: "HPAPANA" },
    { value: "KADANA", label: "KADANA" },
    { value: "KADATA", label: "KADATA" },
    { value: "KAKAYA", label: "KAKAYA" },
    { value: "KAMAMA", label: "KAMAMA" },
    { value: "KASAKA", label: "KASAKA" },
    { value: "LABANA", label: "LABANA" },
    { value: "LATHANA", label: "LATHANA" },
    { value: "MAWATA", label: "MAWATA" },
    { value: "PAKANA", label: "PAKANA" },
    { value: "SAKALA", label: "SAKALA" },
    { value: "THATAKA", label: "THATAKA" },
    { value: "THATANA", label: "THATANA" },
    { value: "WALAMA", label: "WALAMA" },
    { value: "YAYATHA", label: "YAYATHA" },
  ],
  "4": [
    { value: "HAKHANA", label: "HAKHANA" },
    { value: "HPALANA", label: "HPALANA" },
    { value: "HTATALA", label: "HTATALA" },
    { value: "KAKHANA", label: "KAKHANA" },
    { value: "KAPALA", label: "KAPALA" },
    { value: "MATANA", label: "MATANA" },
    { value: "MATAPA", label: "MATAPA" },
    { value: "PALAWA", label: "PALAWA" },
    { value: "SAMANA", label: "SAMANA" },
    { value: "TATANA", label: "TATANA" },
    { value: "TAZANA", label: "TAZANA" },
    { value: "YAKHADA", label: "YAKHADA" },
    { value: "YAZANA", label: "YAZANA" },
  ],
  "5": [
    { value: "AHYATA", label: "AHYATA" },
    { value: "AHTANA", label: "AHTANA" },
    { value: "BAMANA", label: "BAMANA" },
    { value: "BATALA", label: "BATALA" },
    { value: "DAPAYA", label: "DAPAYA" },
    { value: "HAMALA", label: "HAMALA" },
    { value: "HPAPANA", label: "HPAPANA" },
    { value: "HTAKHANA", label: "HTAKHANA" },
    { value: "KABALA", label: "KABALA" },
    { value: "KALANA", label: "KALANA" },
    { value: "KALAHTA", label: "KALAHTA" },
    { value: "KALATA", label: "KALATA" },
    { value: "KALAWA", label: "KALAWA" },
    { value: "KAMANA", label: "KAMANA" },
    { value: "KANANA", label: "KANANA" },
    { value: "KATHANA", label: "KATHANA" },
    { value: "KHAPANA", label: "KHAPANA" },
    { value: "KHATANA", label: "KHATANA" },
    { value: "KHAUNA", label: "KHAUNA" },
    { value: "KHAUTA", label: "KHAUTA" },
    { value: "LAHANA", label: "LAHANA" },
    { value: "LAYANA", label: "LAYANA" },
    { value: "MAKANA", label: "MAKANA" },
    { value: "MALANA", label: "MALANA" },
    { value: "MAMANA", label: "MAMANA" },
    { value: "MAMATA", label: "MAMATA" },
    { value: "MAYANA", label: "MAYANA" },
    { value: "NAYANA", label: "NAYANA" },
    { value: "NGAZANA", label: "NGAZANA" },
    { value: "PALABA", label: "PALABA" },
    { value: "PALANA", label: "PALANA" },
    { value: "SAKANA", label: "SAKANA" },
    { value: "SALAKA", label: "SALAKA" },
    { value: "TAMANA", label: "TAMANA" },
    { value: "TASANA", label: "TASANA" },
    { value: "WALANA", label: "WALANA" },
    { value: "WATHANA", label: "WATHANA" },
    { value: "YABANA", label: "YABANA" },
    { value: "YAMAPA", label: "YAMAPA" },
    { value: "YAOUNA", label: "YAOUNA" },
  ],
  "6": [
    { value: "BAPANA", label: "BAPANA" },
    { value: "HTAWANA", label: "HTAWANA" },
    { value: "KALAAH", label: "KALAAH" },
    { value: "KASANA", label: "KASANA" },
    { value: "KATHANA", label: "KATHANA" },
    { value: "LALANA", label: "LALANA" },
    { value: "MAGANA", label: "MAGANA" },
    { value: "MAMANA", label: "MAMANA" },
    { value: "MAANANA", label: "MAANANA" },
    { value: "PAKANA", label: "PAKANA" },
    { value: "PALANA", label: "PALANA" },
    { value: "TATHAYA", label: "TATHAYA" },
    { value: "THAYAKHA", label: "THAYAKHA" },
    { value: "YASANA", label: "YASANA" },
  ],
  "7": [
    { value: "AHHPANA", label: "AHHPANA" },
    { value: "AHTANA", label: "AHTANA" },
    { value: "HPAKANA", label: "HPAKANA" },
    { value: "HPAMANA", label: "HPAMANA" },
    { value: "HTATAPA", label: "HTATAPA" },
    { value: "MANANA", label: "MANANA" },
    { value: "MANYANA", label: "MANYANA" },
    { value: "NATALA", label: "NATALA" },
    { value: "NYALAPA", label: "NYALAPA" },
    { value: "PAKHANA", label: "PAKHANA" },
    { value: "PAKHATA", label: "PAKHATA" },
    { value: "PAMANA", label: "PAMANA" },
    { value: "PANAKA", label: "PANAKA" },
    { value: "PATANA", label: "PATANA" },
    { value: "PATASA", label: "PATASA" },
    { value: "PATATA", label: "PATATA" },
    { value: "TANGANA", label: "TANGANA" },
    { value: "THAKANA", label: "THAKANA" },
    { value: "THANAPA", label: "THANAPA" },
    { value: "THASANA", label: "THASANA" },
    { value: "THAWATA", label: "THAWATA" },
    { value: "WAMANA", label: "WAMANA" },
    { value: "YAKANA", label: "YAKANA" },
    { value: "YATANA", label: "YATANA" },
    { value: "YATAYA", label: "YATAYA" },
    { value: "ZAKANA", label: "ZAKANA" },
  ],
  "8": [
    { value: "AHLANA", label: "AHLANA" },
    { value: "GAGANA", label: "GAGANA" },
    { value: "HTALANA", label: "HTALANA" },
    { value: "KAHTANA", label: "KAHTANA" },
    { value: "KAMANA", label: "KAMANA" },
    { value: "KHAMANA", label: "KHAMANA" },
    { value: "MABANA", label: "MABANA" },
    { value: "MAHTANA", label: "MAHTANA" },
    { value: "MAKANA", label: "MAKANA" },
    { value: "MALANA", label: "MALANA" },
    { value: "MAMANA", label: "MAMANA" },
    { value: "MATANA", label: "MATANA" },
    { value: "MATHANA", label: "MATHANA" },
    { value: "NAMANA", label: "NAMANA" },
    { value: "NGAHPANA", label: "NGAHPANA" },
    { value: "PAKHAKA", label: "PAKHAKA" },
    { value: "PAHPANA", label: "PAHPANA" },
    { value: "PAMANA", label: "PAMANA" },
    { value: "SALANA", label: "SALANA" },
    { value: "SAMANA", label: "SAMANA" },
    { value: "SAPAWA", label: "SAPAWA" },
    { value: "SATAYA", label: "SATAYA" },
    { value: "SAHPANA", label: "SAHPANA" },
    { value: "TATAKA", label: "TATAKA" },
    { value: "THAYANA", label: "THAYANA" },
    { value: "YANAKHA", label: "YANAKHA" },
    { value: "YASAKA", label: "YASAKA" },
  ],
  "9": [
    { value: "AHMAYA", label: "AHMAYA" },
    { value: "AHMAZA", label: "AHMAZA" },
    { value: "CHATHANA", label: "CHATHANA" },
    { value: "DAKHATHA", label: "DAKHATHA" },
    { value: "KAPATA", label: "KAPATA" },
    { value: "KASANA", label: "KASANA" },
    { value: "KHAMASA", label: "KHAMASA" },
    { value: "MAHAMA", label: "MAHAMA" },
    { value: "MAHTALA", label: "MAHTALA" },
    { value: "MALANA", label: "MALANA" },
    { value: "MAMANA", label: "MAMANA" },
    { value: "MATAYA", label: "MATAYA" },
    { value: "PAOULA", label: "PAOULA" },
    { value: "TAKATA", label: "TAKATA" },
    { value: "TATHANA", label: "TATHANA" },
    { value: "TATAOU", label: "TATAOU" },
    { value: "THASANA", label: "THASANA" },
    { value: "WATANA", label: "WATANA" },
    { value: "YAMATHA", label: "YAMATHA" },
  ],
  "10": [
    { value: "BAMANA", label: "BAMANA" },
    { value: "CHAZANA", label: "CHAZANA" },
    { value: "KATAHNA", label: "KATAHNA" },
    { value: "KAMANA", label: "KAMANA" },
    { value: "KAMAWA", label: "KAMAWA" },
    { value: "LAHANA", label: "LAHANA" },
    { value: "MAHANA", label: "MAHANA" },
    { value: "MUDANA", label: "MUDANA" },
    { value: "PAUNG", label: "PAUNG" },
    { value: "THABAYA", label: "THABAYA" },
    { value: "THATANA", label: "THATANA" },
    { value: "YAMANA", label: "YAMANA" },
  ],
  "11": [
    { value: "AHNA", label: "AHNA" },
    { value: "GAKANA", label: "GAKANA" },
    { value: "KAPHANA", label: "KAPHANA" },
    { value: "KATANA", label: "KATANA" },
    { value: "MAANANA", label: "MAANANA" },
    { value: "MAANA", label: "MAANA" },
    { value: "MANAANA", label: "MANAANA" },
    { value: "MATANA", label: "MATANA" },
    { value: "MUHANA", label: "MUHANA" },
    { value: "PANAKA", label: "PANAKA" },
    { value: "PATANA", label: "PATANA" },
    { value: "RATANA", label: "RATANA" },
    { value: "RATHATA", label: "RATHATA" },
    { value: "SATANA", label: "SATANA" },
    { value: "TAKANA", label: "TAKANA" },
    { value: "THATANA", label: "THATANA" },
  ],
  "12": [
    { value: "AHLANA", label: "AHLANA" },
    { value: "BAHANA", label: "BAHANA" },
    { value: "BATATA", label: "BATATA" },
    { value: "DAKHANA", label: "DAKHANA" },
    { value: "DAGATA", label: "DAGATA" },
    { value: "DAGANA", label: "DAGANA" },
    { value: "DAGASA", label: "DAGASA" },
    { value: "ISANA", label: "ISANA" },
    { value: "KAMANA", label: "KAMANA" },
    { value: "KAMAYA", label: "KAMAYA" },
    { value: "KYATA", label: "KYATA" },
    { value: "KYATADA", label: "KYATADA" },
    { value: "LAKANA", label: "LAKANA" },
    { value: "LAMANA", label: "LAMANA" },
    { value: "LAMATA", label: "LAMATA" },
    { value: "LATHANA", label: "LATHANA" },
    { value: "MAYAKA", label: "MAYAKA" },
    { value: "MAGADA", label: "MAGADA" },
    { value: "MAGATA", label: "MAGATA" },
    { value: "OKALA", label: "OKALA" },
    { value: "OKATA", label: "OKATA" },
    { value: "PABATA", label: "PABATA" },
    { value: "PAZADA", label: "PAZADA" },
    { value: "SAKANA", label: "SAKANA" },
    { value: "SACHAUNG", label: "SACHAUNG" },
    { value: "TAKANA", label: "TAKANA" },
    { value: "TAMANA", label: "TAMANA" },
    { value: "THAKATA", label: "THAKATA" },
    { value: "YAKANA", label: "YAKANA" },
  ],
  "13": [
    { value: "HAPANA", label: "HAPANA" },
    { value: "HAPATA", label: "HAPATA" },
    { value: "HATANA", label: "HATANA" },
    { value: "KALAHPA", label: "KALAHPA" },
    { value: "KHAMANA", label: "KHAMANA" },
    { value: "KHAYAHA", label: "KHAYAHA" },
    { value: "KOKANA", label: "KOKANA" },
    { value: "LAKANA", label: "LAKANA" },
    { value: "MAKANA", label: "MAKANA" },
    { value: "MATANA", label: "MATANA" },
    { value: "NAKHANA", label: "NAKHANA" },
    { value: "NASANA", label: "NASANA" },
    { value: "PAHANA", label: "PAHANA" },
    { value: "SAHPANA", label: "SAHPANA" },
    { value: "SASANA", label: "SASANA" },
    { value: "TACHANA", label: "TACHANA" },
    { value: "THANANA", label: "THANANA" },
    { value: "THAPANA", label: "THAPANA" },
    { value: "YASANA", label: "YASANA" },
  ],
  "14": [
    { value: "BOGALA", label: "BOGALA" },
    { value: "DANAPA", label: "DANAPA" },
    { value: "DEDAYA", label: "DEDAYA" },
    { value: "EINMAY", label: "EINMAY" },
    { value: "HATANA", label: "HATANA" },
    { value: "HINTHA", label: "HINTHA" },
    { value: "KANATA", label: "KANATA" },
    { value: "KANGYI", label: "KANGYI" },
    { value: "KATANA", label: "KATANA" },
    { value: "KYAUNG", label: "KYAUNG" },
    { value: "LABUTA", label: "LABUTA" },
    { value: "LAPUTA", label: "LAPUTA" },
    { value: "MAHANA", label: "MAHANA" },
    { value: "MAUBAN", label: "MAUBAN" },
    { value: "MAYA", label: "MAYA" },
    { value: "MYANA", label: "MYANA" },
    { value: "MYAUNG", label: "MYAUNG" },
    { value: "NGAPUD", label: "NGAPUD" },
    { value: "PATANA", label: "PATANA" },
    { value: "PYAPON", label: "PYAPON" },
    { value: "THABA", label: "THABA" },
    { value: "THANAB", label: "THANAB" },
    { value: "YAPYAY", label: "YAPYAY" },
    { value: "ZALANA", label: "ZALANA" },
  ],
};

// ✅ Citizenship Options
const CITIZENSHIP_OPTIONS = [
  { value: "(N)", label: "(N)" },
  { value: "(E)", label: "(E)" },
  { value: "(P)", label: "(P)" },
  { value: "(F)", label: "(F)" },
];

interface NrcInputProps {
  value: string;
  onChange: (fullNrc: string) => void;
  error?: string;
  required?: boolean;
}

const NrcInput: React.FC<NrcInputProps> = ({
  value,
  onChange,
  error,
  required = false,
}) => {
  // ✅ New parse function for format: 11/PANAKA(N)100009
  const parseNrc = (nrc: string) => {
    if (!nrc) return { region: "", township: "", citizenship: "", serial: "" };

    // Try to parse format: 11/PANAKA(N)100009
    const regex = /^(\d+)\/([A-Za-z0-9]+)\(([NEPF])\)(\d+)$/;
    const match = nrc.match(regex);

    if (match) {
      return {
        region: match[1],
        township: match[2],
        citizenship: `(${match[3]})`,
        serial: match[4],
      };
    }

    // Fallback: old format with slashes (12/KAMAYUT/(N)/123456)
    const parts = nrc.split("/");
    if (parts.length >= 4) {
      return {
        region: parts[0],
        township: parts[1],
        citizenship: parts[2],
        serial: parts[3],
      };
    }

    return { region: "", township: "", citizenship: "", serial: "" };
  };

  // ✅ New format function: 11/PANAKA(N)100009 (no slash between citizenship and serial)
  const formatNrc = (
    region: string,
    township: string,
    citizenship: string,
    serial: string,
  ) => {
    if (!region || !township || !citizenship || !serial) return "";
    // Remove parentheses from citizenship if present for the format
    const cleanCitizenship = citizenship.replace(/[()]/g, "");
    return `${region}/${township}(${cleanCitizenship})${serial}`;
  };

  const [selectedRegion, setSelectedRegion] = useState("");
  const [selectedTownship, setSelectedTownship] = useState("");
  const [selectedCitizenship, setSelectedCitizenship] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [townshipOptions, setTownshipOptions] = useState<
    Array<{ value: string; label: string }>
  >([]);

  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [forceRender, setForceRender] = useState(0);

  // Parse value and update all states
  useEffect(() => {
    if (value) {
      const parsed = parseNrc(value);
      console.log("🔄 NrcInput - Parsing value:", value, "→", parsed);

      if (parsed.region) {
        setIsAutoFilling(true);
        setSelectedRegion(parsed.region);
      }
      if (parsed.citizenship) {
        setSelectedCitizenship(parsed.citizenship);
      }
      if (parsed.serial) {
        setSerialNumber(parsed.serial);
      }

      if (parsed.township) {
        setTimeout(() => {
          console.log("🏘️ Setting township after region:", parsed.township);
          setSelectedTownship(parsed.township);
          setForceRender((prev) => prev + 1);
        }, 50);
      }

      setTimeout(() => setIsAutoFilling(false), 200);
    } else {
      setSelectedRegion("");
      setSelectedTownship("");
      setSelectedCitizenship("");
      setSerialNumber("");
    }
  }, [value]);

  // Load township options when region changes
  useEffect(() => {
    if (selectedRegion && TOWNSHIPS_BY_REGION[selectedRegion]) {
      console.log("📍 Loading townships for region:", selectedRegion);
      setTownshipOptions(TOWNSHIPS_BY_REGION[selectedRegion]);
    } else {
      setTownshipOptions([]);
    }
  }, [selectedRegion]);

  // Verify and force township selection after options are loaded
  useEffect(() => {
    if (selectedTownship && townshipOptions.length > 0) {
      const townshipExists = townshipOptions.some(
        (t) => t.value === selectedTownship,
      );
      console.log(
        "🔍 Verifying township:",
        selectedTownship,
        "Exists:",
        townshipExists,
      );

      if (townshipExists) {
        console.log("✅ Keeping township:", selectedTownship);
        setForceRender((prev) => prev + 1);
      } else {
        console.warn("⚠️ Township not found, resetting");
        setSelectedTownship("");
      }
    }
  }, [townshipOptions, selectedTownship]);

  // ✅ Update using new format
  const updateFullNrc = (
    region: string,
    township: string,
    citizenship: string,
    serial: string,
  ) => {
    if (region && township && citizenship && serial) {
      const formattedNrc = formatNrc(region, township, citizenship, serial);
      onChange(formattedNrc);
    } else {
      // Partial update - don't send incomplete NRC
      onChange("");
    }
  };

  const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const region = e.target.value;
    setSelectedRegion(region);
    setSelectedTownship("");
    if (region && selectedCitizenship && serialNumber) {
      updateFullNrc(region, "", selectedCitizenship, serialNumber);
    } else {
      onChange("");
    }
  };

  const handleTownshipChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const township = e.target.value;
    setSelectedTownship(township);
    if (selectedRegion && township && selectedCitizenship && serialNumber) {
      updateFullNrc(
        selectedRegion,
        township,
        selectedCitizenship,
        serialNumber,
      );
    } else {
      onChange("");
    }
  };

  const handleCitizenshipChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const citizenship = e.target.value;
    setSelectedCitizenship(citizenship);
    if (selectedRegion && selectedTownship && citizenship && serialNumber) {
      updateFullNrc(
        selectedRegion,
        selectedTownship,
        citizenship,
        serialNumber,
      );
    } else {
      onChange("");
    }
  };

  const handleSerialChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let serial = e.target.value;
    serial = serial.replace(/[^0-9]/g, "").slice(0, 6);
    setSerialNumber(serial);
    if (selectedRegion && selectedTownship && selectedCitizenship && serial) {
      updateFullNrc(
        selectedRegion,
        selectedTownship,
        selectedCitizenship,
        serial,
      );
    } else {
      onChange("");
    }
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        NRC Number {required && <span className="text-red-500">*</span>}
      </label>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
        <div>
          <select
            value={selectedRegion}
            onChange={handleRegionChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
          >
            <option value="">State</option>
            {REGIONS.map((region) => (
              <option key={region.value} value={region.value}>
                {region.label}
              </option>
            ))}
          </select>
        </div>

        <div key={`township-${forceRender}-${selectedTownship}`}>
          <select
            value={selectedTownship || ""}
            onChange={handleTownshipChange}
            disabled={!selectedRegion}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent disabled:bg-gray-100"
          >
            <option value="">Township</option>
            {townshipOptions.map((township) => (
              <option key={township.value} value={township.value}>
                {township.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={selectedCitizenship}
            onChange={handleCitizenshipChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
          >
            <option value="">Citizen</option>
            {CITIZENSHIP_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <input
            type="text"
            value={serialNumber}
            onChange={handleSerialChange}
            placeholder="000000"
            maxLength={6}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
          />
        </div>
      </div>
      <p className="text-xs text-gray-400 mt-1">
        Example: 11 / PANAKA (N) 100009 → 11/PANAKA(N)100009
      </p>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default NrcInput;
