// features/profile/Profile.tsx
import React, { useState, useEffect } from "react";
import {
  useGetMyInfoQuery,
  useUpdateProfileMutation,
  useUploadProfileImageMutation,
  useDeleteProfileImageMutation,
} from "../../services/profileApi";
import Toast from "../../components/Toast"; // Import the shared Toast component

// ============================================
// Confirmation Modal Component
// ============================================
const ConfirmModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message,
  confirmText = "Confirm",
  cancelText = "Cancel"
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onConfirm: () => void; 
  title: string; 
  message: string;
  confirmText?: string;
  cancelText?: string;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden animate-scale-up">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
          <p className="text-gray-600 text-sm">{message}</p>
        </div>
        <div className="flex gap-3 p-4 bg-gray-50 border-t border-gray-100">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 text-sm font-medium text-white rounded-xl transition bg-[#044f76] hover:bg-[#066a9e]"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================
// NRC CONFIGURATION - Complete for all 14 Regions
// ============================================

const REGIONS = [
  { value: "1", label: "1/", name: "Kachin State" },
  { value: "2", label: "2/", name: "Kayah State" },
  { value: "3", label: "3/", name: "Kayin State" },
  { value: "4", label: "4/", name: "Chin State" },
  { value: "5", label: "5/", name: "Sagaing Region" },
  { value: "6", label: "6/", name: "Tanintharyi Region" },
  { value: "7", label: "7/", name: "Bago Region" },
  { value: "8", label: "8/", name: "Magway Region" },
  { value: "9", label: "9/", name: "Mandalay Region" },
  { value: "10", label: "10/", name: "Mon State" },
  { value: "11", label: "11/", name: "Rakhine State" },
  { value: "12", label: "12/", name: "Yangon Region" },
  { value: "13", label: "13/", name: "Shan State" },
  { value: "14", label: "14/", name: "Ayeyarwady Region" },
];

const TOWNSHIPS_BY_REGION: Record<string, Array<{ value: string; label: string }>> = {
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
    { value: "YAKANA", label: "YAKANA" }
],
"2": [
    { value: "BALAKHAY", label: "BALAKHAY" }, // ဖားဆောင်း (ဘောလခဲ)
    { value: "DAMASA", label: "DAMASA" },     // ဒီမော့ဆို
    { value: "HPASANA", label: "HPASANA" },   // ဖားဆောင်း
    { value: "HPAYASA", label: "HPAYASA" },   // ဖရူးဆို
    { value: "LAKANA", label: "LAKANA" },     // လွိင်ကော်
    { value: "MASANA", label: "MASANA" },     // မဲစဲ့
    { value: "YATANA", label: "YATANA" },     // ရှားတော
    { value: "YATHANA", label: "YATHANA" }    // ယာဒို
],
"3": [
    { value: "BAHANA", label: "BAHANA" },    // ဘားအံ (BaAhNa ကို BAHANA ဟု ပြင်ထားသည်)
    { value: "BAGALA", label: "BAGALA" },    // ဘိုကလေး (သို) ပိုင်ကျုံ
    { value: "BATHASA", label: "BATHASA" },  // ဘုရားသုံးဆူ
    { value: "HPAPANA", label: "HPAPANA" },  // ဖာပွန်
    { value: "KADANA", label: "KADANA" },    // ကျိုက်ဒုံ
    { value: "KADATA", label: "KADATA" },    // ကြာအင်းဆိပ်ကြီး
    { value: "KAKAYA", label: "KAKAYA" },    // ကော့ကရိတ်
    { value: "KAMAMA", label: "KAMAMA" },    // ကမမောင်း
    { value: "KASAKA", label: "KASAKA" },    // ကျုံဒိုး
    { value: "LABANA", label: "LABANA" },    // လှိင်းဘွဲ
    { value: "LATHANA", label: "LATHANA" },  // လိပ်သို
    { value: "MAWATA", label: "MAWATA" },    // မြဝတီ
    { value: "PAKANA", label: "PAKANA" },    // ပိုင်ကျုံ
    { value: "SAKALA", label: "SAKALA" },    // စုကလိ
    { value: "THATAKA", label: "THATAKA" },  // သံတောင်ကြီး
    { value: "THATANA", label: "THATANA" },  // သံတောင်
    { value: "WALAMA", label: "WALAMA" },    // ဝေါလေမြိုင်
    { value: "YAYATHA", label: "YAYATHA" }   // ယယသ (ယေတွင်းကုန်း)
],
"4": [
    { value: "HAKHANA", label: "HAKHANA" },    // Hakha - ဟားခါး
    { value: "HPALANA", label: "HPALANA" },    // Falam - ဖလမ်း
    { value: "HTATALA", label: "HTATALA" },    // Thantlang - ထန်တလန်
    { value: "KAKHANA", label: "KAKHANA" },    // Khaikam - ခိုင်ကမ်
    { value: "KAPALA", label: "KAPALA" },      // Kanpetlet - ကန်ပက်လက်
    { value: "MATANA", label: "MATANA" },      // Matupi - မတူပီ
    { value: "MATAPA", label: "MATAPA" },      // Matupi (Alternative)
    { value: "PALAWA", label: "PALAWA" },      // Paletwa - ပလက်ဝ
    { value: "SAMANA", label: "SAMANA" },      // Samee - ဆာမီး
    { value: "TATANA", label: "TATANA" },      // Tiddim - တီးတိန်
    { value: "TAZANA", label: "TAZANA" },      // Tonzang - တွန်းဇံ
    { value: "YAKHADA", label: "YAKHADA" },    // Rakhine Daung - ရခိုင်ဒိုင်
    { value: "YAZANA", label: "YAZANA" }       // Rezua - ရေဇွာ
],
"5": [
    { value: "AHYATA", label: "AHYATA" },    // Ayadaw - အရာတော်
    { value: "AHTANA", label: "AHTANA" },    // Indaw - အင်းတော်
    { value: "BAMANA", label: "BAMANA" },    // Banmauk - ဗန်းမောက်
    { value: "BATALA", label: "BATALA" },    // Butalin - ဘုတလင်
    { value: "DAPAYA", label: "DAPAYA" },    // Depayin - ဒီပဲယင်း
    { value: "HAMALA", label: "HAMALA" },    // Homalin - ဟုမ္မလင်း
    { value: "HPAPANA", label: "HPAPANA" },  // Hpinlebu - ပင်လည်ဘူး
    { value: "HTAKHANA", label: "HTAKHANA" },// Htigyaing - ထီးချိုင့်
    { value: "KABALA", label: "KABALA" },    // Kanbalu - ကန့်ဘလူ
    { value: "KALANA", label: "KALANA" },    // Kale - ကလေး
    { value: "KALAHTA", label: "KALAHTA" },  // Kalewa - ကလေးဝ
    { value: "KALATA", label: "KALATA" },    // Katha - ကသာ
    { value: "KALAWA", label: "KALAWA" },    // Kalewa (Alternative)
    { value: "KAMANA", label: "KAMANA" },    // Kani - ကနီ
    { value: "KANANA", label: "KANANA" },    // Kani (Alternative)
    { value: "KATHANA", label: "KATHANA" },  // Katha (Alternative)
    { value: "KHAPANA", label: "KHAPANA" },  // Khanti - ခန္တီး
    { value: "KHATANA", label: "KHATANA" },  // Khin-U - ခင်ဦး
    { value: "KHAUNA", label: "KHAUNA" },    // Khin-U (Alternative)
    { value: "KHAUTA", label: "KHAUTA" },    // Kyunhla - ကျွန်းလှ
    { value: "LAHANA", label: "LAHANA" },    // Lahe - လဟယ်
    { value: "LAYANA", label: "LAYANA" },    // Layshi - လေးရှီး
    { value: "MAKANA", label: "MAKANA" },    // Monywa - မုံရွာ
    { value: "MALANA", label: "MALANA" },    // Mingin - မင်းကင်း
    { value: "MAMANA", label: "MAMANA" },    // Mawlaik - မော်လိုက်
    { value: "MAMATA", label: "MAMATA" },    // Myaung - မြောင်
    { value: "MAYA)NA", label: "MAYA)NA" },  // Myinmu - မြင်းမူ
    { value: "NAYANA", label: "NAYANA" },    // Nanyun - နန်းယွန်း
    { value: "NGAZANA", label: "NGAZANA" },  // Ngazun - ငါးဇွန်
    { value: "PALABA", label: "PALABA" },    // Pale - ပုလဲ
    { value: "PALANA", label: "PALANA" },    // Paungbyin - ဖောင်းပြင်
    { value: "SAKANA", label: "SAKANA" },    // Sagaing - စစ်ကိုင်း
    { value: "SALAKA", label: "SALAKA" },    // Salingyi - ဆားလင်းကြီး
    { value: "TAMANA", label: "TAMANA" },    // Tamu - တမူး
    { value: "TASANA", label: "TASANA" },    // Taze - တန့်ဆည်
    { value: "WALANA", label: "WALANA" },    // Wetlet - ဝက်လက်
    { value: "WATHANA", label: "WATHANA" },  // Wuntho - ဝန်းသို
    { value: "YABANA", label: "YABANA" },    // Ye-U - ရေဦး
    { value: "YAMAPA", label: "YAMAPA" },    // Yinmabin - ယင်းမာပင်
    { value: "YAOUNA", label: "YAOUNA" }     // Yinmabin (Alternative)
],
"6": [
    { value: "BAPANA", label: "BAPANA" },    // Pwintbyu - ပွင့်ဖြူ
    { value: "HTAWANA", label: "HTAWANA" },  // Hti-Lin - ထီးလင်း
    { value: "KALAAH", label: "KALAAH" },    // Kanma - ကံမ
    { value: "KASANA", label: "KASANA" },    // Kyaukhtu - ကျောက်ထု
    { value: "KATHANA", label: "KATHANA" },  // Kamma (Alternative)
    { value: "LALANA", label: "LALANA" },    // Lan-Ywa - လမ်းရွာ
    { value: "MAGANA", label: "MAGANA" },    // Magway - မကွေး (အသစ်ထည့်ထားသည်)
    { value: "MAMANA", label: "MAMANA" },    // Minbu - မင်းဘူး
    { value: "MAANANA", label: "MAANANA" },  // Myothit - မြို့သစ် (အသစ်ထည့်ထားသည်)
    { value: "PAKANA", label: "PAKANA" },    // Pakokku - ပခုက္ကူ (အသစ်ထည့်ထားသည်)
    { value: "PALANA", label: "PALANA" },    // Pauk - ပေါက်
    { value: "TATHAYA", label: "TATHAYA" },  // Taungdwingyi - တောင်တွင်းကြီး
    { value: "THAYAKHA", label: "THAYAKHA" },// Thayet - သရက်
    { value: "YASANA", label: "YASANA" }     // Yesagyo - ရေစကြို (အသစ်ထည့်ထားသည်)
],
"7": [
    { value: "AHHPANA", label: "AHHPANA" },  // အုတ်ဖို
    { value: "AHTANA", label: "AHTANA" },    // အုတ်တွင်း
    { value: "HPAKANA", label: "HPAKANA" },  // ဖဒို (PaKhaNa ကို အစားထိုးရန်)
    { value: "HPAMANA", label: "HPAMANA" },  // ဖြူး
    { value: "HTATAPA", label: "HTATAPA" },  // ထန်းတပင်
    { value: "MANANA", label: "MANANA" },    // မင်းလှ
    { value: "MANYANA", label: "MANYANA" },  // မိုးညို
    { value: "NATALA", label: "NATALA" },    // နတ်တလင်း
    { value: "NYALAPA", label: "NYALAPA" },  // ညောင်လေးပင်
    { value: "PAKHANA", label: "PAKHANA" },  // ပဲခူး
    { value: "PAKHATA", label: "PAKHATA" },  // ပန်းတောင်း
    { value: "PAMANA", label: "PAMANA" },    // ပေါက်ခေါင်း
    { value: "PANAKA", label: "PANAKA" },    // ပေါင်းတည်
    { value: "PATANA", label: "PATANA" },    // ပေါက်တော (သို့) ပဒေါင်း
    { value: "PATASA", label: "PATASA" },    // ပေါင်းတလည်
    { value: "PATATA", label: "PATATA" },    // ပျဉ်ပုံကြီး
    { value: "TANGANA", label: "TANGANA" },  // တောင်ငူ
    { value: "THAKANA", label: "THAKANA" },  // သာယာဝတီ
    { value: "THANAPA", label: "THANAPA" },  // သနပ်ပင်
    { value: "THASANA", label: "THASANA" },  // သဲကုန်း
    { value: "THAWATA", label: "THAWATA" },  // သာဝတ္ထိ (သို့) သုံးဆယ်
    { value: "WAMANA", label: "WAMANA" },    // ဝေါ
    { value: "YAKANA", label: "YAKANA" },    // ရေတာရှည်
    { value: "YATANA", label: "YATANA" },    // ရွှေတောင်
    { value: "YATAYA", label: "YATAYA" },    // ရွှေကျင်
    { value: "ZAKANA", label: "ZAKANA" }     // ဇီးကုန်း
],
"8": [
    { value: "AHLANA", label: "AHLANA" },    // အောင်လံ
    { value: "GAGANA", label: "GAGANA" },    // ဂန့်ဂေါ
    { value: "HTALANA", label: "HTALANA" },  // ထီးလင်း
    { value: "KAHTANA", label: "KAHTANA" },  // ကံမ
    { value: "KAMANA", label: "KAMANA" },    // ကျောင်းဖြူ (သို့) ကံမ
    { value: "KHAMANA", label: "KHAMANA" },  // ခန္တီး (သို့) မြို့နယ်တစ်ခုခု
    { value: "MABANA", label: "MABANA" },    // မင်းဘူး
    { value: "MAHTANA", label: "MAHTANA" },  // မင်းတုန်း
    { value: "MAKANA", label: "MAKANA" },    // မကွေး
    { value: "MALANA", label: "MALANA" },    // မင်းလှ
    { value: "MAMANA", label: "MAMANA" },    // မင်းတပ် (သို့) မင်းဘူး
    { value: "MATANA", label: "MATANA" },    // မတူပီ (သို့) မကွေးနယ်
    { value: "MATHANA", label: "MATHANA" },  // မြို့သစ်
    { value: "NAMANA", label: "NAMANA" },    // နတ်မောက်
    { value: "NGAHPANA", label: "NGAHPANA" },// ငဖဲ
    { value: "PAKHAKA", label: "PAKHAKA" },  // ပခုက္ကူ
    { value: "PAHPANA", label: "PAHPANA" },  // ပွင့်ဖြူ
    { value: "PAMANA", label: "PAMANA" },    // ပေါက်
    { value: "SALANA", label: "SALANA" },    // ဆလင်း
    { value: "SAMANA", label: "SAMANA" },    // ဆိပ်ဖြူ
    { value: "SAPAWA", label: "SAPAWA" },    // ဆင်ပေါင်ဝဲ
    { value: "SATA YA", label: "SATA YA" },  // စေတုတ္တရာ
    { value: "SAHPANA", label: "SAHPANA" },  // ဆော
    { value: "TATAKA", label: "TATAKA" },    // တောင်တွင်းကြီး
    { value: "THAYANA", label: "THAYANA" },  // သရက်
    { value: "YANAKHA", label: "YANAKHA" },  // ရေနံချောင်း
    { value: "YASAKA", label: "YASAKA" }     // ရေစကြို
],
"9": [
    { value: "AHMAYA", label: "AHMAYA" },    // Amarapura - အမရပူရ
    { value: "AHMAZA", label: "AHMAZA" },    // Aungmyaythazan - အောင်မြေသာစံ
    { value: "CHATHANA", label: "CHATHANA" },// Chanayethazan - ချမ်းအေးသာစံ (KhaAhZa အစား သုံးလေ့ရှိသည်)
    { value: "DAKHATHA", label: "DAKHATHA" },// Dekkhinathiri - ဒက္ခိဏသီရိ (နေပြည်တော်နယ်မြေ)
    { value: "KAPATA", label: "KAPATA" },    // Kyaukpadaung - ကျောက်ပန်းတောင်း
    { value: "KASANA", label: "KASANA" },    // Kyaukse - ကျောက်ဆည်
    { value: "KHAMASA", label: "KHAMASA" },  // Khin-U (သို့) တခြားမြို့နယ်
    { value: "MAHAMA", label: "MAHAMA" },    // Mahaaungmyay - မဟာအောင်မြေ
    { value: "MAHTALA", label: "MAHTALA" },  // Meiktila - မိတ္ထီလာ
    { value: "MALANA", label: "MALANA" },    // Mahlaing - မလှိုင်
    { value: "MAMANA", label: "MAMANA" },    // Madaya - မတ္တရာ
    { value: "MATAYA", label: "MATAYA" },    // Madaya (Alternative)
    { value: "PAOULA", label: "PAOULA" },    // Pyin Oo Lwin - ပြင်ဦးလွင် (အသစ်ထည့်ထားသည်)
    { value: "TAKATA", label: "TAKATA" },    // Tada-U - တံတားဦး
    { value: "TATHANA", label: "TATHANA" },  // Thazi - သာစည်
    { value: "TATAOU", label: "TATAOU" },    // Tada-U (Alternative)
    { value: "THASANA", label: "THASANA" },  // Thabeikkyin - သပိတ်ကျင်း
    { value: "WATANA", label: "WATANA" },    // Wundwin - ဝမ်းတွင်း
    { value: "YAMATHA", label: "YAMATHA" }   // Yamethin - ရမည်းသင်း
],
"10": [
    { value: "BAMANA", label: "BAMANA" },    // Bilin - ဘီးလင်း
    { value: "CHAZANA", label: "CHAZANA" },  // Chaungzon - ချောင်းဆုံ
    { value: "KATAHNA", label: "KATAHNA" },  // Kyaikto - ကျိုက်ထို
    { value: "KAMANA", label: "KAMANA" },    // Kyaikmaraw - ကျိုက်မရော
    { value: "KAMAWA", label: "KAMAWA" },    // Karamawa - ကရမဝ
    { value: "LAHANA", label: "LAHANA" },    // Lamaing - လမိုင်း
    { value: "MAHANA", label: "MAHANA" },    // Mawlamyine - မော်လမြိုင်
    { value: "MUDANA", label: "MUDANA" },    // Mudon - မုဒုံ
    { value: "PAUNG", label: "PAUNG" },      // Paung - ပေါင်
    { value: "THABAYA", label: "THABAYA" },  // Thanbyuzayat - သံဖြူဇရပ်
    { value: "THATANA", label: "THATANA" },  // Thaton - သထုံ
    { value: "YAMANA", label: "YAMANA" }     // Ye - ရေး
],
"11": [
  { value: "AHNA", label: "AHNA" },       // Ann - အမ်း
  { value: "GAKANA", label: "GAKANA" },   // Gwa - ဂွ
  { value: "KAPHANA", label: "KAPHANA" }, // Kyaukpyu - ကျောက်ဖြူ
  { value: "KATANA", label: "KATANA" },   // Kyauktaw - ကျောက်တော်
  { value: "MAANANA", label: "MAANANA" }, // Myebon - မြေပုံ
  { value: "MAANA", label: "MAANA" },     // Minbya - မင်းပြား
  { value: "MANAANA", label: "MANAANA" }, // Manaung - မာန်အောင်
  { value: "MATANA", label: "MATANA" },   // Maungdaw - မောင်တော
  { value: "MUHANA", label: "MUHANA" },   // Mrauk-U - မြောက်ဦး
  { value: "PANAKA", label: "PANAKA" },   // Ponnagyun - ပုဏ္ဏားကျွန်း
  { value: "PATANA", label: "PATANA" },   // Pauktaw - ပေါက်တော
  { value: "RATANA", label: "RATANA" },   // Ramree - ရမ်းဗြဲ
  { value: "RATHATA", label: "RATHATA" }, // Rathedaung - ရသေ့တောင်
  { value: "SATANA", label: "SATANA" },   // Sittwe - စစ်တွေ
  { value: "TAKANA", label: "TAKANA" },   // Toungup - တောင်ကုတ်
  { value: "THATANA", label: "THATANA" }  // Thandwe - သံတွဲ
],
"12": [
    { value: "AHLANA", label: "AHLANA" },    // Ahlone - အလုံ
    { value: "BAHANA", label: "BAHANA" },    // Bahan - ဗဟန်း
    { value: "BATATA", label: "BATATA" },    // Botahtaung - ဗိုလ်တထောင် (BoTaTa ကို ပြင်ထားသည်)
    { value: "DAKHANA", label: "DAKHANA" },  // Dagon - ဒဂုံ (အသစ်ထည့်ထားသည်)
    { value: "DAGATA", label: "DAGATA" },    // Dagon Myothit (South) - ဒဂုံတောင်
    { value: "DAGANA", label: "DAGANA" },    // Dagon Myothit (North) - ဒဂုံမြောက်
    { value: "DAGASA", label: "DAGASA" },    // Dagon Myothit (Seikkan) - ဒဂုံဆိပ်ကမ်း
    { value: "ISANA", label: "ISANA" },      // Insein - အင်းစိန် (InnSaNa ကို ပြင်ထားသည်)
    { value: "KAMANA", label: "KAMANA" },    // Kyauktada - ကျောက်တံတား
    { value: "KAMAYA", label: "KAMAYA" },    // Kamayut - ကမာရွတ်
    { value: "KYATA", label: "KYATA" },      // Kyauktada (Alternative)
    { value: "KYATADA", label: "KYATADA" },  // Kyauktada (Standard)
    { value: "LAKANA", label: "LAKANA" },    // Latha - လသာ
    { value: "LAMANA", label: "LAMANA" },    // Lanmadaw - လမ်းမတော်
    { value: "LAMATA", label: "LAMATA" },    // Latha (Alternative)
    { value: "LATHANA", label: "LATHANA" },  // Latha (Standard)
    { value: "MAYAKA", label: "MAYAKA" },    // Mayangone - မရမ်းကုန်း
    { value: "MAGADA", label: "MAGADA" },    // Mingaladon - မင်္ဂလာဒုံ
    { value: "MAGATA", label: "MAGATA" },    // Mingala Taungnyunt - မင်္ဂလာတောင်ညွန့်
    { value: "OKALA", label: "OKALA" },      // North Okkalapa - မြောက်ဥက္ကလာ
    { value: "OKATA", label: "OKATA" },      // South Okkalapa - တောင်ဥက္ကလာ
    { value: "PABATA", label: "PABATA" },    // Pabedan - ပန်းဘဲတန်း
    { value: "PAZADA", label: "PAZADA" },    // Pazundaung - ပုဇွန်တောင်
    { value: "SAKANA", label: "SAKANA" },    // Seikkan - ဆိပ်ကမ်း
    { value: "SACHAUNG", label: "SACHAUNG" },// Sanchaung - စမ်းချောင်း
    { value: "TAKANA", label: "TAKANA" },    // Taikkyi - တိုက်ကြီး
    { value: "TAMANA", label: "TAMANA" },    // Tamwe - တာမွေ
    { value: "THAKATA", label: "THAKATA" },  // Thaketa - သာကေတ
    { value: "YAKANA", label: "YAKANA" }     // Yankin - ရန်ကင်း
],
"13": [
    { value: "HAPANA", label: "HAPANA" },    // Hopong - ဟိုပုံး
    { value: "HAPATA", label: "HAPATA" },    // Hopang - ဟိုပန်
    { value: "HATANA", label: "HATANA" },    // Hsipaw - သီပေါ
    { value: "KALAHPA", label: "KALAHPA" },  // Kalaw - ကလော
    { value: "KHAMANA", label: "KHAMANA" },  // Kengtung - ကျိုင်းတုံ
    { value: "KHAYAHA", label: "KHAYAHA" },  // Kyaukme - ကျောက်မဲ
    { value: "KOKANA", label: "KOKANA" },    // Konkyan - ကုန်းကြမ်း (အသစ်ထည့်ထားသည်)
    { value: "LAKANA", label: "LAKANA" },    // Loilem - လွိုင်လင် (အသစ်ထည့်ထားသည်)
    { value: "MAKANA", label: "MAKANA" },    // Muse - မူဆယ် (အသစ်ထည့်ထားသည်)
    { value: "MATANA", label: "MATANA" },    // Mawkmai - မောက်မယ် (အသစ်ထည့်ထားသည်)
    { value: "NAKHANA", label: "NAKHANA" },  // Namhkam - နမ့်ခမ်း (အသစ်ထည့်ထားသည်)
    { value: "NASANA", label: "NASANA" },    // Nansang - နမ့်စန် (အသစ်ထည့်ထားသည်)
    { value: "PAHANA", label: "PAHANA" },    // Pangsang - ပန်ဆန်း (အသစ်ထည့်ထားသည်)
    { value: "SAHPANA", label: "SAHPANA" },  // Hsihseng - ဆီဆိုင်
    { value: "SASANA", label: "SASANA" },    // Sansai - ဆန်ဆိုင်း
    { value: "TACHANA", label: "TACHANA" },  // Tachileik - တာချီလိတ် (အသစ်ထည့်ထားသည်)
    { value: "THANANA", label: "THANANA" },  // Tangyan - တန့်ယန်း
    { value: "THAPANA", label: "THAPANA" },  // Thaunggyi - တောင်ကြီး
    { value: "YASANA", label: "YASANA" }     // Ywangan - ရွာငံ (အသစ်ထည့်ထားသည်)
],
"14": [
    { value: "BAKALA", label: "BAKALA" },    // Bogale - ဘိုကလေး
    { value: "DADAYA", label: "DADAYA" },    // Dedaye - ဒေးဒရဲ
    { value: "DAPHAYA", label: "DAPHAYA" },  // Danubyu - ဓနုဖြူ
    { value: "HATHANA", label: "HATHANA" },  // Hinthada - ဟင်္သာတ (အသစ်ထည့်ထားသည်)
    { value: "HPAPANA", label: "HPAPANA" },  // Pyapon - ဖျာပုံ
    { value: "KAGANA", label: "KAGANA" },    // Kyaunggon - ကျောင်းကုန်း (အသစ်ထည့်ထားသည်)
    { value: "KATAHNA", label: "KATAHNA" },  // Kyaiklat - ကျိုက်လတ် (အသစ်ထည့်ထားသည်)
    { value: "MAMANA", label: "MAMANA" },    // Myaungmya - မြောင်းမြ
    { value: "PATHANA", label: "PATHANA" },  // Pathein - ပုသိမ်
    { value: "PASALA", label: "PASALA" },    // Pyapon (Alternative) သို့မဟုတ် ပန်းတနော်
    { value: "THAPANA", label: "THAPANA" },  // Thabaung - သာပေါင်း
    { value: "WAKHAMA", label: "WAKHAMA" },  // Wakema - ဝါးခယ်မ
    { value: "YAKANA", label: "YAKANA" },    // Yekyi - ရေကြည်
    { value: "YATHAYA", label: "YATHAYA" }   // Yegyi (Alternative) သို့မဟုတ် သာပေါင်းနယ်
]
};
const CITIZENSHIP_OPTIONS = [
  { value: "N", label: "N (National)" },
  { value: "E", label: "E (Associate)" },
  { value: "P", label: "P (Naturalized)" },
  { value: "F", label: "F (Foreigner)" },
];

const formatGender = (gender?: string | null) => {
  if (gender === "M") return "Male";
  if (gender === "F") return "Female";
  return "-";
};

const formatDateForDisplay = (dateString?: string | null) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

const parseNRC = (nrcString?: string | null) => {
  if (!nrcString) return { region: "", township: "", citizenship: "N", number: "" };
  const match = nrcString.match(/^(\d+)\/([A-Za-z\s-]+)\(([A-Z])\)(\d{6})$/);
  if (match) {
    return { region: match[1], township: match[2], citizenship: match[3], number: match[4] };
  }
  return { region: "", township: "", citizenship: "N", number: "" };
};

const formatNRC = (region: string, township: string, citizenship: string, number: string) => {
  if (!region || !township || !citizenship || !number) return "";
  return `${region}/${township}(${citizenship})${number}`;
};

const validatePhoneNumber = (phone: string): string | null => {
  if (!phone || phone.trim() === "") return null;
  const cleaned = phone.replace(/[\s\-()]/g, "");
  if (!/^\+?[\d]+$/.test(cleaned)) {
    return "Phone number can only contain digits, spaces, hyphens, parentheses, and an optional leading '+'.";
  }
  if (cleaned.length < 7) {
    return `Phone number is too short. Minimum 7 digits required (current: ${cleaned.length} digits).`;
  }
  if (cleaned.length > 15) {
    return `Phone number exceeds maximum length of 15 digits (current: ${cleaned.length} digits). Please enter a valid phone number.`;
  }
  return null;
};

const validateDateOfBirth = (dateOfBirth: string): string | null => {
  if (!dateOfBirth) return null;
  const birthDate = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  if (age < 18) {
    return `You must be at least 18 years old. Current age: ${age} years.`;
  }
  return null;
};

// Modern NRC Field Component
const NRCField = ({ label, value, onChange, required = false }: { 
  label: string; value: string; onChange: (nrcString: string) => void; required?: boolean;
}) => {
  const [components, setComponents] = useState(() => parseNRC(value));
  const [error, setError] = useState("");

  const availableTownships = components.region ? TOWNSHIPS_BY_REGION[components.region] || [] : [];

  const handleChange = (field: string, fieldValue: string) => {
    const updated = { ...components, [field]: fieldValue };
    if (field === "region") updated.township = "";
    if (field === "number") {
      const cleaned = fieldValue.replace(/\D/g, "").slice(0, 6);
      updated.number = cleaned;
      setError(cleaned.length > 0 && cleaned.length !== 6 ? "NRC number must be exactly 6 digits" : "");
    }
    setComponents(updated);
    onChange(formatNRC(updated.region, updated.township, updated.citizenship, updated.number));
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-all">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <select
          value={components.region}
          onChange={(e) => handleChange("region", e.target.value)}
          className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent bg-gray-50/50"
        >
          <option value="">Select Region</option>
          {REGIONS.map(region => (
            <option key={region.value} value={region.value}>{region.label} ({region.name})</option>
          ))}
        </select>
        <select
          value={components.township}
          onChange={(e) => handleChange("township", e.target.value)}
          disabled={!components.region}
          className={`w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#044f76] ${
            !components.region ? "bg-gray-100 cursor-not-allowed" : "bg-gray-50/50"
          }`}
        >
          <option value="">Select Township</option>
          {availableTownships.map(township => (
            <option key={township.value} value={township.value}>{township.value}</option>
          ))}
        </select>
        <select
          value={components.citizenship}
          onChange={(e) => handleChange("citizenship", e.target.value)}
          className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#044f76] bg-gray-50/50"
        >
          {CITIZENSHIP_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <input
          type="text"
          value={components.number}
          onChange={(e) => handleChange("number", e.target.value)}
          placeholder="123456"
          maxLength={6}
          className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#044f76] bg-gray-50/50"
        />
      </div>
      {error && <p className="text-rose-500 text-xs mt-2">{error}</p>}
      {components.region && components.township && components.number && (
        <p className="text-xs text-gray-400 mt-2">
          Preview: <span className="font-mono text-gray-600">{formatNRC(components.region, components.township, components.citizenship, components.number)}</span>
        </p>
      )}
    </div>
  );
};

// Modern Profile Image Component
const ProfileImage = ({ imageUrl, onUpload, onDelete, isLoading, staffName, showToast }: { 
  imageUrl: string | null; onUpload: (file: File) => Promise<void>; onDelete: () => Promise<void>; 
  isLoading: boolean; staffName?: string; showToast: (message: string, type: "success" | "error" | "info") => void;
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/jfif"];
    if (!allowed.includes(file.type)) {
      showToast("Only JPG, PNG, JFIF images are allowed", "error");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      showToast("File size exceeds 3MB", "error");
      return;
    }
    setUploading(true);
    await onUpload(file);
    setUploading(false);
  };

  const handleDeleteConfirm = async () => {
    setShowDeleteConfirm(false);
    await onDelete();
  };

  return (
    <>
      <div className="relative group">
        <div className="relative">
          {imageUrl ? (
            <img src={imageUrl} alt="Profile" className="w-28 h-28 rounded-2xl object-cover shadow-lg ring-4 ring-white/50" />
          ) : (
            <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-[#044f76] to-[#066a9e] flex items-center justify-center text-4xl shadow-lg ring-4 ring-white/50">
              <span className="text-white font-bold">{staffName?.charAt(0) || "U"}</span>
            </div>
          )}
          <div className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-2">
            <label className="cursor-pointer bg-white rounded-xl p-2 shadow-lg hover:scale-105 transition-transform">
              <svg className="w-4 h-4 text-[#044f76]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <input type="file" accept="image/jpeg,image/png,image/jfif" hidden onChange={handleFileChange} disabled={uploading || isLoading} />
            </label>
            {imageUrl && (
              <button onClick={() => setShowDeleteConfirm(true)} className="bg-white rounded-xl p-2 shadow-lg hover:scale-105 transition-transform">
                <svg className="w-4 h-4 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
          {(uploading || isLoading) && (
            <div className="absolute inset-0 rounded-2xl bg-black/60 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>
      </div>
      
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteConfirm}
        title="Remove Profile Image"
        message="Are you sure you want to remove your profile image?"
        confirmText="Remove"
        cancelText="Cancel"
      />
    </>
  );
};

// Modern Info Card Component
const InfoCard = ({ label, value }: { label: string; value: string | null }) => (
  <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all">
    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
    <p className="text-gray-800 font-medium mt-1 break-words">{value || "-"}</p>
  </div>
);

// Section Header Component
const SectionHeader = ({ title, subtitle, onEdit, isEditing }: { title: string; subtitle: string; onEdit: () => void; isEditing: boolean }) => (
  <div className="flex flex-wrap justify-between items-center mb-6">
    <div>
      <h2 className="text-xl font-bold text-gray-800">{title}</h2>
      <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
    </div>
    <button onClick={onEdit} className="px-5 py-2 bg-[#044f76] text-white rounded-xl hover:bg-[#066a9e] transition-all shadow-sm hover:shadow-md text-sm font-medium">
      {isEditing ? "Cancel" : "Edit"}
    </button>
  </div>
);

// Form Field Component with Label
const FormField = ({ label, name, value, onChange, type = "text", placeholder, error, required = false, disabled = false }: any) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={name} className="text-sm font-medium text-gray-700">
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    {type === "select" ? (
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="bg-white rounded-xl p-3 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#044f76] disabled:bg-gray-100 disabled:cursor-not-allowed"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {onChange.props?.children}
      </select>
    ) : type === "textarea" ? (
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={2}
        disabled={disabled}
        className="bg-white rounded-xl p-3 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#044f76] resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
      />
    ) : (
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className="bg-white rounded-xl p-3 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#044f76] disabled:bg-gray-100 disabled:cursor-not-allowed"
      />
    )}
    {error && <p className="text-rose-500 text-xs mt-1">{error}</p>}
  </div>
);

const Profile: React.FC = () => {
  const { data: profile, isLoading, refetch } = useGetMyInfoQuery(undefined);
  const [updateProfile] = useUpdateProfileMutation();
  const [uploadImage] = useUploadProfileImageMutation();
  const [deleteImage] = useDeleteProfileImageMutation();

  const [editPersonalMode, setEditPersonalMode] = useState(false);
  const [editContactMode, setEditContactMode] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info"; id: number } | null>(null);
  const [showPersonalConfirm, setShowPersonalConfirm] = useState(false);
  const [showContactConfirm, setShowContactConfirm] = useState(false);

  const [personalFormData, setPersonalFormData] = useState({
    staffName: "", email: "", gender: "", dateOfBirth: "", nrcNo: "",
    nationality: "", maritalStatus: "", race: "", religion: "", birthPlace: "", otherName: "", reason: "",
  });

  const [contactFormData, setContactFormData] = useState({
    contactAddress: "", permanentAddress: "", phoneNo: "", presentPhoneNo: "", permanentPhoneNo: "",
    emergencyMobileNo: "", relationWithEmergencyMobile: "", fatherName: "", fatherNrcNo: "",
    fatherOccupation: "", spouseName: "", spouseNrcNo: "", spouseOccupation: "", reason: "",
  });

  const [personalErrors, setPersonalErrors] = useState({ dateOfBirth: "" });
  const [contactErrors, setContactErrors] = useState({ 
    phoneNo: "", presentPhoneNo: "", permanentPhoneNo: "", emergencyMobileNo: "" 
  });

  let toastIdCounter = 0;

  const showToast = (message: string, type: "success" | "error" | "info") => {
    const id = toastIdCounter++;
    setToast({ message, type, id });
    setTimeout(() => {
      setToast(prev => prev?.id === id ? null : prev);
    }, 3000);
  };

  useEffect(() => {
    if (profile) {
      setPersonalFormData({
        staffName: profile.staffName || "", email: profile.email || "", gender: profile.gender || "",
        dateOfBirth: profile.dateOfBirth || "", nrcNo: profile.nrcNo || "", nationality: profile.nationality || "",
        maritalStatus: profile.maritalStatus || "", race: profile.race || "", religion: profile.religion || "",
        birthPlace: profile.birthPlace || "", otherName: profile.otherName || "", reason: "",
      });
      setContactFormData({
        contactAddress: profile.contactAddress || "", permanentAddress: profile.permanentAddress || "",
        phoneNo: profile.phoneNo || "", presentPhoneNo: profile.presentPhoneNo || "",
        permanentPhoneNo: profile.permanentPhoneNo || "", emergencyMobileNo: profile.emergencyMobileNo || "",
        relationWithEmergencyMobile: profile.relationWithEmergencyMobile || "", fatherName: profile.fatherName || "",
        fatherNrcNo: profile.fatherNrcNo || "", fatherOccupation: profile.fatherOccupation || "",
        spouseName: profile.spouseName || "", spouseNrcNo: profile.spouseNrcNo || "",
        spouseOccupation: profile.spouseOccupation || "", reason: "",
      });
      setImageUrl(profile.profileImageUrl ? `http://localhost:8080${profile.profileImageUrl}` : null);
    }
  }, [profile]);

  const handlePersonalChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setPersonalFormData({ ...personalFormData, [name]: value });
    if (name === "dateOfBirth") {
      setPersonalErrors(prev => ({ ...prev, dateOfBirth: validateDateOfBirth(value) || "" }));
    }
  };

  const handleContactChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setContactFormData({ ...contactFormData, [name]: value });
    const error = validatePhoneNumber(value) || "";
    setContactErrors(prev => ({ ...prev, [name]: error }));
  };

  const handlePersonalSubmit = async () => {
    setShowPersonalConfirm(false);
    
    const dobError = validateDateOfBirth(personalFormData.dateOfBirth);
    if (dobError) {
      setPersonalErrors(prev => ({ ...prev, dateOfBirth: dobError }));
      showToast(dobError, "error");
      return;
    }
    try {
      const { email, ...payload } = personalFormData;
      await updateProfile(payload).unwrap();
      showToast("Personal information updated successfully", "success");
      setEditPersonalMode(false);
      refetch();
    } catch (err: any) {
      showToast(`Update failed: ${err?.data?.message || "Unknown error"}`, "error");
    }
  };

  const handleContactSubmit = async () => {
    setShowContactConfirm(false);
    
    const phoneFields = ["phoneNo", "presentPhoneNo", "permanentPhoneNo", "emergencyMobileNo"];
    let hasError = false;
    phoneFields.forEach(field => {
      const value = contactFormData[field as keyof typeof contactFormData];
      const error = validatePhoneNumber(value);
      if (error) {
        setContactErrors(prev => ({ ...prev, [field]: error }));
        hasError = true;
      }
    });
    if (hasError) {
      showToast("Please fix the errors in the form before saving.", "error");
      return;
    }
    try {
      await updateProfile(contactFormData).unwrap();
      showToast("Contact & Family information updated successfully", "success");
      setEditContactMode(false);
      refetch();
    } catch (err: any) {
      showToast(`Update failed: ${err?.data?.message || "Unknown error"}`, "error");
    }
  };

  const handleImageUpload = async (file: File) => {
    const localPreview = URL.createObjectURL(file);
    setImageUrl(localPreview);
    try {
      const result = await uploadImage(file).unwrap();
      setImageUrl(`http://localhost:8080${result.profileImageUrl}`);
      await refetch();
      showToast("Profile image uploaded successfully", "success");
    } catch (err) {
      showToast("Failed to upload image", "error");
      setImageUrl(profile?.profileImageUrl ? `http://localhost:8080${profile.profileImageUrl}` : null);
    }
  };

  const handleDeleteImage = async () => {
    try {
      await deleteImage().unwrap();
      setImageUrl(null);
      await refetch();
      showToast("Profile image removed successfully", "success");
    } catch (err) {
      showToast("Failed to remove image", "error");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="w-8 h-8 border-3 border-[#044f76] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  
  if (!profile) return <div>No profile data</div>;

  return (
    <>
      <div className="w-full h-full bg-gradient-to-br from-gray-50 to-white overflow-y-auto">
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        
        {/* Hero Banner */}
        <div className="relative bg-gradient-to-r from-[#cfe3ec] to-[#066a9e] overflow-hidden">
          <div className="absolute inset-0 opacity-10"></div>
          <div className="relative px-6 py-10">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <ProfileImage 
                imageUrl={imageUrl} 
                onUpload={handleImageUpload} 
                onDelete={handleDeleteImage} 
                isLoading={isLoading} 
                staffName={profile!.staffName}
                showToast={showToast}
              />
              <div className="text-center md:text-left">
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{profile!.staffName}</h1>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  {profile?.positionName && (
                    <span className="px-3 py-1 bg-white/20 rounded-full text-sm text-white backdrop-blur-sm">
                      {profile.positionName}
                    </span>
                  )}
                  {profile?.departmentName && (
                    <span className="px-3 py-1 bg-white/20 rounded-full text-sm text-white backdrop-blur-sm">
                      Department: {profile.departmentName}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-8 max-w-7xl mx-auto">
          {/* Personal Information Section */}
          <div className="mb-10">
            <SectionHeader 
              title="Personal Information" 
              subtitle="Manage your personal details"
              onEdit={() => setEditPersonalMode(!editPersonalMode)}
              isEditing={editPersonalMode}
            />

            {editPersonalMode ? (
              <form onSubmit={(e) => { e.preventDefault(); setShowPersonalConfirm(true); }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField label="Full Name" name="staffName" value={personalFormData.staffName} onChange={handlePersonalChange} required />
                  <FormField label="Email" name="email" value={personalFormData.email} onChange={handlePersonalChange} type="email" disabled />
                  <div className="flex flex-col gap-1">
                    <label htmlFor="gender" className="text-sm font-medium text-gray-700">Gender</label>
                    <select id="gender" name="gender" value={personalFormData.gender} onChange={handlePersonalChange} className="bg-white rounded-xl p-3 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#044f76]">
                      <option value="">Select Gender</option>
                      <option value="M">Male</option>
                      <option value="F">Female</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="dateOfBirth" className="text-sm font-medium text-gray-700">Date of Birth</label>
                    <input type="date" id="dateOfBirth" name="dateOfBirth" value={personalFormData.dateOfBirth} onChange={handlePersonalChange} className="bg-white rounded-xl p-3 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#044f76]" />
                    {personalErrors.dateOfBirth && <p className="text-rose-500 text-xs mt-1">⚠️ {personalErrors.dateOfBirth}</p>}
                  </div>
                </div>
                <NRCField label="NRC Number" value={personalFormData.nrcNo} onChange={(nrc) => setPersonalFormData(prev => ({ ...prev, nrcNo: nrc }))} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField label="Nationality" name="nationality" value={personalFormData.nationality} onChange={handlePersonalChange} />
                  <FormField label="Marital Status" name="maritalStatus" value={personalFormData.maritalStatus} onChange={handlePersonalChange} />
                  <FormField label="Race" name="race" value={personalFormData.race} onChange={handlePersonalChange} />
                  <FormField label="Religion" name="religion" value={personalFormData.religion} onChange={handlePersonalChange} />
                  <FormField label="Birth Place" name="birthPlace" value={personalFormData.birthPlace} onChange={handlePersonalChange} />
                  <FormField label="Other Name" name="otherName" value={personalFormData.otherName} onChange={handlePersonalChange} />
                </div>
                <FormField label="Reason for changes (audit log)" name="reason" value={personalFormData.reason} onChange={handlePersonalChange} type="textarea" placeholder="Reason for changes" />
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setEditPersonalMode(false)} className="px-6 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 transition">Cancel</button>
                  <button type="submit" className="px-6 py-2 bg-[#044f76] text-white rounded-xl hover:bg-[#066a9e] transition">Save Changes</button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <InfoCard label="Staff No" value={profile!.staffNo} />
                <InfoCard label="Email" value={profile!.email} />
                <InfoCard label="Gender" value={formatGender(profile!.gender)} />
                <InfoCard label="Date of Birth" value={formatDateForDisplay(profile!.dateOfBirth)} />
                <InfoCard label="NRC No" value={profile!.nrcNo || "-"} />
                <InfoCard label="Nationality" value={profile!.nationality} />
                <InfoCard label="Marital Status" value={profile!.maritalStatus} />
                <InfoCard label="Race" value={profile!.race} />
                <InfoCard label="Religion" value={profile!.religion} />
                <InfoCard label="Birth Place" value={profile!.birthPlace} />
                <InfoCard label="Other Name" value={profile!.otherName} />
                <InfoCard label="Staff Type" value={profile!.staffType} />
                <InfoCard label="Role" value={profile!.roleName} />
              </div>
            )}
          </div>

          {/* Contact & Family Section */}
          <div>
            <SectionHeader 
              title="Contact & Family" 
              subtitle="Manage your contact and family information"
              onEdit={() => setEditContactMode(!editContactMode)}
              isEditing={editContactMode}
            />

            {editContactMode ? (
              <form onSubmit={(e) => { e.preventDefault(); setShowContactConfirm(true); }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField label="Contact Address" name="contactAddress" value={contactFormData.contactAddress} onChange={handleContactChange} />
                  <FormField label="Permanent Address" name="permanentAddress" value={contactFormData.permanentAddress} onChange={handleContactChange} />
                  <FormField label="Phone No" name="phoneNo" value={contactFormData.phoneNo} onChange={handleContactChange} error={contactErrors.phoneNo} />
                  <FormField label="Present Phone No" name="presentPhoneNo" value={contactFormData.presentPhoneNo} onChange={handleContactChange} error={contactErrors.presentPhoneNo} />
                  <FormField label="Permanent Phone No" name="permanentPhoneNo" value={contactFormData.permanentPhoneNo} onChange={handleContactChange} error={contactErrors.permanentPhoneNo} />
                  <FormField label="Emergency Mobile No" name="emergencyMobileNo" value={contactFormData.emergencyMobileNo} onChange={handleContactChange} error={contactErrors.emergencyMobileNo} />
                  <FormField label="Relation (Emergency)" name="relationWithEmergencyMobile" value={contactFormData.relationWithEmergencyMobile} onChange={handleContactChange} />
                  <FormField label="Father Name" name="fatherName" value={contactFormData.fatherName} onChange={handleContactChange} />
                  <FormField label="Father Occupation" name="fatherOccupation" value={contactFormData.fatherOccupation} onChange={handleContactChange} />
                  <FormField label="Spouse Name" name="spouseName" value={contactFormData.spouseName} onChange={handleContactChange} />
                  <FormField label="Spouse Occupation" name="spouseOccupation" value={contactFormData.spouseOccupation} onChange={handleContactChange} />
                </div>
                <NRCField label="Father NRC Number" value={contactFormData.fatherNrcNo} onChange={(nrc) => setContactFormData(prev => ({ ...prev, fatherNrcNo: nrc }))} />
                <NRCField label="Spouse NRC Number" value={contactFormData.spouseNrcNo} onChange={(nrc) => setContactFormData(prev => ({ ...prev, spouseNrcNo: nrc }))} />
                <FormField label="Reason for changes (audit log)" name="reason" value={contactFormData.reason} onChange={handleContactChange} type="textarea" placeholder="Reason for changes" />
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setEditContactMode(false)} className="px-6 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 transition">Cancel</button>
                  <button type="submit" className="px-6 py-2 bg-[#044f76] text-white rounded-xl hover:bg-[#066a9e] transition">Save Changes</button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <InfoCard label="Contact Address" value={profile!.contactAddress} />
                <InfoCard label="Permanent Address" value={profile!.permanentAddress} />
                <InfoCard label="Phone No" value={profile!.phoneNo} />
                <InfoCard label="Present Phone No" value={profile!.presentPhoneNo} />
                <InfoCard label="Permanent Phone No" value={profile!.permanentPhoneNo} />
                <InfoCard label="Emergency Mobile" value={profile!.emergencyMobileNo} />
                <InfoCard label="Relation (Emergency)" value={profile!.relationWithEmergencyMobile} />
                <InfoCard label="Father Name" value={profile!.fatherName} />
                <InfoCard label="Father NRC No" value={profile!.fatherNrcNo} />
                <InfoCard label="Father Occupation" value={profile!.fatherOccupation} />
                <InfoCard label="Spouse Name" value={profile!.spouseName} />
                <InfoCard label="Spouse NRC No" value={profile!.spouseNrcNo} />
                <InfoCard label="Spouse Occupation" value={profile!.spouseOccupation} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modals */}
      <ConfirmModal
        isOpen={showPersonalConfirm}
        onClose={() => setShowPersonalConfirm(false)}
        onConfirm={handlePersonalSubmit}
        title="Save Personal Information"
        message="Are you sure you want to save these changes to your personal information?"
        confirmText="Save Changes"
        cancelText="Cancel"
      />

      <ConfirmModal
        isOpen={showContactConfirm}
        onClose={() => setShowContactConfirm(false)}
        onConfirm={handleContactSubmit}
        title="Save Contact Information"
        message="Are you sure you want to save these changes to your contact and family information?"
        confirmText="Save Changes"
        cancelText="Cancel"
      />
    </>
  );
};

export default Profile;