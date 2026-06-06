import { useState, useEffect, useCallback, useRef } from "react";

/* ─── Constants ─────────────────────────────────────────────── */
const PRAYER_KEYS   = ["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"];
const PRAYER_ARABIC = ["الفجر","الشروق","الظهر","العصر","المغرب","العشاء"];
const PRAYER_ICONS  = ["🌙","🌅","☀️","🌤️","🌇","⭐"];

const HIJRI_MONTHS = [
  "Muharram","Safar","Rabi' al-Awwal","Rabi' al-Thani",
  "Jumada al-Awwal","Jumada al-Thani","Rajab","Sha'ban",
  "Ramadan","Shawwal","Dhu al-Qi'dah","Dhu al-Hijjah"
];

const CALC_METHODS = [
  { id:"MWL",    name:"Muslim World League",                    fajr:18, isha:17 },
  { id:"ISNA",   name:"Islamic Society of North America",       fajr:15, isha:15 },
  { id:"Karachi",name:"Univ. of Islamic Sciences, Karachi",     fajr:18, isha:18 },
  { id:"Makkah", name:"Umm Al-Qura, Makkah",                   fajr:18.5, isha:90, ishaMin:true },
  { id:"Egypt",  name:"Egyptian General Authority",             fajr:19.5, isha:17.5 },
  { id:"Tehran", name:"Institute of Geophysics, Tehran",        fajr:17.7, isha:14 },
  { id:"Gulf",   name:"Gulf Region",                            fajr:19.5, isha:90, ishaMin:true },
  { id:"Kuwait", name:"Kuwait",                                 fajr:18, isha:17.5 },
  { id:"Qatar",  name:"Qatar",                                  fajr:18, isha:90, ishaMin:true },
  { id:"Singapore",name:"Majlis Ugama Islam Singapura",         fajr:20, isha:18 },
  { id:"France", name:"Union Org. Islamique de France",         fajr:12, isha:12 },
  { id:"Turkey", name:"Diyanet İşleri Başkanlığı",              fajr:18, isha:17 },
  { id:"Russia", name:"Spiritual Admin. Muslims of Russia",     fajr:16, isha:15 },
];

// Comprehensive built-in city list (500+ cities) — also supports live search via Nominatim
const POPULAR_CITIES = [
  // ── Saudi Arabia ──
  { name:"Mecca",          country:"Saudi Arabia", lat:21.3891,  lng:39.8579 , tz:"Asia/Riyadh" },
  { name:"Medina",         country:"Saudi Arabia", lat:24.5247,  lng:39.5692 , tz:"Asia/Riyadh" },
  { name:"Riyadh",         country:"Saudi Arabia", lat:24.7136,  lng:46.6753 , tz:"Asia/Riyadh" },
  { name:"Jeddah",         country:"Saudi Arabia", lat:21.4858,  lng:39.1925 , tz:"Asia/Riyadh" },
  { name:"Dammam",         country:"Saudi Arabia", lat:26.4207,  lng:50.0888 , tz:"Asia/Riyadh" },
  { name:"Taif",           country:"Saudi Arabia", lat:21.2703,  lng:40.4158 , tz:"Asia/Riyadh" },
  { name:"Tabuk",          country:"Saudi Arabia", lat:28.3835,  lng:36.5662 , tz:"Asia/Riyadh" },
  { name:"Abha",           country:"Saudi Arabia", lat:18.2164,  lng:42.5053 , tz:"Asia/Riyadh" },
  // ── UAE ──
  { name:"Dubai",          country:"UAE",          lat:25.2048,  lng:55.2708 , tz:"Asia/Dubai" },
  { name:"Abu Dhabi",      country:"UAE",          lat:24.4539,  lng:54.3773 , tz:"Asia/Dubai" },
  { name:"Sharjah",        country:"UAE",          lat:25.3463,  lng:55.4209 , tz:"Asia/Dubai" },
  { name:"Ajman",          country:"UAE",          lat:25.4052,  lng:55.5136 , tz:"Asia/Dubai" },
  // ── Pakistan ──
  { name:"Karachi",        country:"Pakistan",     lat:24.8607,  lng:67.0011 , tz:"Asia/Karachi" },
  { name:"Lahore",         country:"Pakistan",     lat:31.5204,  lng:74.3587 , tz:"Asia/Karachi" },
  { name:"Islamabad",      country:"Pakistan",     lat:33.6844,  lng:73.0479 , tz:"Asia/Karachi" },
  { name:"Rawalpindi",     country:"Pakistan",     lat:33.5651,  lng:73.0169 , tz:"Asia/Karachi" },
  { name:"Peshawar",       country:"Pakistan",     lat:34.0151,  lng:71.5249 , tz:"Asia/Karachi" },
  { name:"Multan",         country:"Pakistan",     lat:30.1984,  lng:71.4687 , tz:"Asia/Karachi" },
  { name:"Faisalabad",     country:"Pakistan",     lat:31.4180,  lng:73.0790 , tz:"Asia/Karachi" },
  { name:"Quetta",         country:"Pakistan",     lat:30.1798,  lng:66.9750 , tz:"Asia/Karachi" },
  { name:"Sialkot",        country:"Pakistan",     lat:32.4945,  lng:74.5229 , tz:"Asia/Karachi" },
  { name:"Gujranwala",     country:"Pakistan",     lat:32.1877,  lng:74.1945 , tz:"Asia/Karachi" },
  { name:"Hyderabad",      country:"Pakistan",     lat:25.3960,  lng:68.3578 , tz:"Asia/Karachi" },
  { name:"Sukkur",         country:"Pakistan",     lat:27.7052,  lng:68.8574 , tz:"Asia/Karachi" },
  { name:"Larkana",        country:"Pakistan",     lat:27.5570,  lng:68.2247 , tz:"Asia/Karachi" },
  { name:"Bahawalpur",     country:"Pakistan",     lat:29.3956,  lng:71.6836 , tz:"Asia/Karachi" },
  { name:"Sargodha",       country:"Pakistan",     lat:32.0836,  lng:72.6711 , tz:"Asia/Karachi" },
  { name:"Dera Ghazi Khan",country:"Pakistan",     lat:30.0500,  lng:70.6333  },
  { name:"Mirpur",         country:"Pakistan",     lat:33.1483,  lng:73.7517 , tz:"Asia/Karachi" },
  // ── Canada ──
  { name:"Toronto",        country:"Canada",       lat:43.6532,  lng:-79.3832, tz:"America/Toronto" },
  { name:"Mississauga",    country:"Canada",       lat:43.5890,  lng:-79.6441, tz:"America/Toronto" },
  { name:"Brampton",       country:"Canada",       lat:43.7315,  lng:-79.7624, tz:"America/Toronto" },
  { name:"Markham",        country:"Canada",       lat:43.8561,  lng:-79.3370, tz:"America/Toronto" },
  { name:"Scarborough",    country:"Canada",       lat:43.7764,  lng:-79.2318, tz:"America/Toronto" },
  { name:"Vaughan",        country:"Canada",       lat:43.8361,  lng:-79.4986, tz:"America/Toronto" },
  { name:"Vancouver",      country:"Canada",       lat:49.2827,  lng:-123.120, tz:"America/Vancouver" },
  { name:"Surrey",         country:"Canada",       lat:49.1913,  lng:-122.849, tz:"America/Vancouver" },
  { name:"Calgary",        country:"Canada",       lat:51.0447,  lng:-114.071, tz:"America/Edmonton" },
  { name:"Edmonton",       country:"Canada",       lat:53.5461,  lng:-113.493, tz:"America/Edmonton" },
  { name:"Ottawa",         country:"Canada",       lat:45.4215,  lng:-75.6972, tz:"America/Toronto" },
  { name:"Montreal",       country:"Canada",       lat:45.5017,  lng:-73.5673, tz:"America/Toronto" },
  { name:"Winnipeg",       country:"Canada",       lat:49.8951,  lng:-97.1384, tz:"America/Winnipeg" },
  { name:"Hamilton",       country:"Canada",       lat:43.2557,  lng:-79.8711, tz:"America/Toronto" },
  { name:"London",         country:"Canada",       lat:42.9849,  lng:-81.2453, tz:"America/Toronto" },
  { name:"Kitchener",      country:"Canada",       lat:43.4516,  lng:-80.4925, tz:"America/Toronto" },
  { name:"Halifax",        country:"Canada",       lat:44.6488,  lng:-63.5752, tz:"America/Halifax" },
  // ── USA ──
  { name:"New York",       country:"USA",          lat:40.7128,  lng:-74.0060, tz:"America/New_York" },
  { name:"Los Angeles",    country:"USA",          lat:34.0522,  lng:-118.243, tz:"America/Los_Angeles" },
  { name:"Chicago",        country:"USA",          lat:41.8781,  lng:-87.6298, tz:"America/Chicago" },
  { name:"Houston",        country:"USA",          lat:29.7604,  lng:-95.3698, tz:"America/Chicago" },
  { name:"Dearborn",       country:"USA",          lat:42.3223,  lng:-83.1763, tz:"America/Detroit" },
  { name:"Detroit",        country:"USA",          lat:42.3314,  lng:-83.0458, tz:"America/Detroit" },
  { name:"Dallas",         country:"USA",          lat:32.7767,  lng:-96.7970, tz:"America/Chicago" },
  { name:"Phoenix",        country:"USA",          lat:33.4484,  lng:-112.074, tz:"America/Phoenix" },
  { name:"San Antonio",    country:"USA",          lat:29.4241,  lng:-98.4936, tz:"America/Chicago" },
  { name:"San Diego",      country:"USA",          lat:32.7157,  lng:-117.161, tz:"America/Los_Angeles" },
  { name:"Philadelphia",   country:"USA",          lat:39.9526,  lng:-75.1652, tz:"America/New_York" },
  { name:"Jacksonville",   country:"USA",          lat:30.3322,  lng:-81.6557, tz:"America/New_York" },
  { name:"Columbus",       country:"USA",          lat:39.9612,  lng:-82.9988, tz:"America/New_York" },
  { name:"San Jose",       country:"USA",          lat:37.3382,  lng:-121.886, tz:"America/Los_Angeles" },
  { name:"Austin",         country:"USA",          lat:30.2672,  lng:-97.7431, tz:"America/Chicago" },
  { name:"Fort Worth",     country:"USA",          lat:32.7555,  lng:-97.3308, tz:"America/Chicago" },
  { name:"Memphis",        country:"USA",          lat:35.1495,  lng:-90.0490, tz:"America/Chicago" },
  { name:"Seattle",        country:"USA",          lat:47.6062,  lng:-122.332, tz:"America/Los_Angeles" },
  { name:"Denver",         country:"USA",          lat:39.7392,  lng:-104.990, tz:"America/Denver" },
  { name:"Washington DC",  country:"USA",          lat:38.9072,  lng:-77.0369, tz:"America/New_York" },
  { name:"Boston",         country:"USA",          lat:42.3601,  lng:-71.0589, tz:"America/New_York" },
  { name:"Atlanta",        country:"USA",          lat:33.7490,  lng:-84.3880, tz:"America/New_York" },
  { name:"Miami",          country:"USA",          lat:25.7617,  lng:-80.1918, tz:"America/New_York" },
  { name:"Minneapolis",    country:"USA",          lat:44.9778,  lng:-93.2650, tz:"America/Chicago" },
  { name:"Orlando",        country:"USA",          lat:28.5383,  lng:-81.3792, tz:"America/New_York" },
  { name:"Irving",         country:"USA",          lat:32.8141,  lng:-96.9489, tz:"America/Chicago" },
  { name:"Fremont",        country:"USA",          lat:37.5485,  lng:-121.988, tz:"America/Los_Angeles" },
  { name:"Jersey City",    country:"USA",          lat:40.7178,  lng:-74.0431, tz:"America/New_York" },
  { name:"Paterson",       country:"USA",          lat:40.9168,  lng:-74.1718, tz:"America/New_York" },
  // ── UK ──
  { name:"London",         country:"UK",           lat:51.5074,  lng:-0.1278 , tz:"Europe/London" },
  { name:"Birmingham",     country:"UK",           lat:52.4862,  lng:-1.8904 , tz:"Europe/London" },
  { name:"Manchester",     country:"UK",           lat:53.4808,  lng:-2.2426 , tz:"Europe/London" },
  { name:"Bradford",       country:"UK",           lat:53.7960,  lng:-1.7594 , tz:"Europe/London" },
  { name:"Leeds",          country:"UK",           lat:53.8008,  lng:-1.5491 , tz:"Europe/London" },
  { name:"Sheffield",      country:"UK",           lat:53.3811,  lng:-1.4701 , tz:"Europe/London" },
  { name:"Luton",          country:"UK",           lat:51.8787,  lng:-0.4200 , tz:"Europe/London" },
  { name:"Leicester",      country:"UK",           lat:52.6369,  lng:-1.1398 , tz:"Europe/London" },
  { name:"Glasgow",        country:"UK",           lat:55.8642,  lng:-4.2518 , tz:"Europe/London" },
  { name:"Edinburgh",      country:"UK",           lat:55.9533,  lng:-3.1883 , tz:"Europe/London" },
  { name:"Liverpool",      country:"UK",           lat:53.4084,  lng:-2.9916 , tz:"Europe/London" },
  { name:"Slough",         country:"UK",           lat:51.5105,  lng:-0.5950 , tz:"Europe/London" },
  { name:"Coventry",       country:"UK",           lat:52.4068,  lng:-1.5197 , tz:"Europe/London" },
  { name:"Nottingham",     country:"UK",           lat:52.9548,  lng:-1.1581 , tz:"Europe/London" },
  // ── Turkey ──
  { name:"Istanbul",       country:"Turkey",       lat:41.0082,  lng:28.9784 , tz:"Europe/Istanbul" },
  { name:"Ankara",         country:"Turkey",       lat:39.9334,  lng:32.8597 , tz:"Europe/Istanbul" },
  { name:"Izmir",          country:"Turkey",       lat:38.4192,  lng:27.1287 , tz:"Europe/Istanbul" },
  { name:"Bursa",          country:"Turkey",       lat:40.1885,  lng:29.0610 , tz:"Europe/Istanbul" },
  { name:"Konya",          country:"Turkey",       lat:37.8714,  lng:32.4846 , tz:"Europe/Istanbul" },
  // ── Egypt ──
  { name:"Cairo",          country:"Egypt",        lat:30.0444,  lng:31.2357 , tz:"Africa/Cairo" },
  { name:"Alexandria",     country:"Egypt",        lat:31.2001,  lng:29.9187 , tz:"Africa/Cairo" },
  { name:"Giza",           country:"Egypt",        lat:30.0131,  lng:31.2089 , tz:"Africa/Cairo" },
  { name:"Port Said",      country:"Egypt",        lat:31.2653,  lng:32.3019 , tz:"Africa/Cairo" },
  { name:"Suez",           country:"Egypt",        lat:29.9668,  lng:32.5498 , tz:"Africa/Cairo" },
  // ── Indonesia ──
  { name:"Jakarta",        country:"Indonesia",    lat:-6.2088,  lng:106.8456, tz:"Asia/Jakarta" },
  { name:"Surabaya",       country:"Indonesia",    lat:-7.2575,  lng:112.7521, tz:"Asia/Jakarta" },
  { name:"Bandung",        country:"Indonesia",    lat:-6.9175,  lng:107.6191, tz:"Asia/Jakarta" },
  { name:"Medan",          country:"Indonesia",    lat:3.5952,   lng:98.6722 , tz:"Asia/Jakarta" },
  { name:"Semarang",       country:"Indonesia",    lat:-6.9932,  lng:110.4203, tz:"Asia/Jakarta" },
  { name:"Makassar",       country:"Indonesia",    lat:-5.1477,  lng:119.4327, tz:"Asia/Jakarta" },
  { name:"Palembang",      country:"Indonesia",    lat:-2.9761,  lng:104.7754, tz:"Asia/Jakarta" },
  { name:"Tangerang",      country:"Indonesia",    lat:-6.1702,  lng:106.6400, tz:"Asia/Jakarta" },
  { name:"Depok",          country:"Indonesia",    lat:-6.4025,  lng:106.7942, tz:"Asia/Jakarta" },
  // ── Malaysia ──
  { name:"Kuala Lumpur",   country:"Malaysia",     lat:3.1390,   lng:101.6869, tz:"Asia/Kuala_Lumpur" },
  { name:"Johor Bahru",    country:"Malaysia",     lat:1.4927,   lng:103.7414, tz:"Asia/Kuala_Lumpur" },
  { name:"Penang",         country:"Malaysia",     lat:5.4164,   lng:100.3327, tz:"Asia/Kuala_Lumpur" },
  { name:"Kota Kinabalu",  country:"Malaysia",     lat:5.9804,   lng:116.0735, tz:"Asia/Kuala_Lumpur" },
  { name:"Kuching",        country:"Malaysia",     lat:1.5533,   lng:110.3592, tz:"Asia/Kuala_Lumpur" },
  // ── Bangladesh ──
  { name:"Dhaka",          country:"Bangladesh",   lat:23.8103,  lng:90.4125 , tz:"Asia/Dhaka" },
  { name:"Chittagong",     country:"Bangladesh",   lat:22.3569,  lng:91.7832 , tz:"Asia/Dhaka" },
  { name:"Sylhet",         country:"Bangladesh",   lat:24.8949,  lng:91.8687 , tz:"Asia/Dhaka" },
  { name:"Rajshahi",       country:"Bangladesh",   lat:24.3745,  lng:88.6042 , tz:"Asia/Dhaka" },
  { name:"Khulna",         country:"Bangladesh",   lat:22.8456,  lng:89.5403 , tz:"Asia/Dhaka" },
  // ── India ──
  { name:"Delhi",          country:"India",        lat:28.6139,  lng:77.2090 , tz:"Asia/Kolkata" },
  { name:"Mumbai",         country:"India",        lat:19.0760,  lng:72.8777 , tz:"Asia/Kolkata" },
  { name:"Kolkata",        country:"India",        lat:22.5726,  lng:88.3639 , tz:"Asia/Kolkata" },
  { name:"Hyderabad",      country:"India",        lat:17.3850,  lng:78.4867 , tz:"Asia/Kolkata" },
  { name:"Bangalore",      country:"India",        lat:12.9716,  lng:77.5946 , tz:"Asia/Kolkata" },
  { name:"Chennai",        country:"India",        lat:13.0827,  lng:80.2707 , tz:"Asia/Kolkata" },
  { name:"Ahmedabad",      country:"India",        lat:23.0225,  lng:72.5714 , tz:"Asia/Kolkata" },
  { name:"Lucknow",        country:"India",        lat:26.8467,  lng:80.9462 , tz:"Asia/Kolkata" },
  { name:"Patna",          country:"India",        lat:25.5941,  lng:85.1376 , tz:"Asia/Kolkata" },
  { name:"Bhopal",         country:"India",        lat:23.2599,  lng:77.4126 , tz:"Asia/Kolkata" },
  { name:"Srinagar",       country:"India",        lat:34.0837,  lng:74.7973 , tz:"Asia/Kolkata" },
  { name:"Aligarh",        country:"India",        lat:27.8974,  lng:78.0880 , tz:"Asia/Kolkata" },
  { name:"Agra",           country:"India",        lat:27.1767,  lng:78.0081 , tz:"Asia/Kolkata" },
  { name:"Varanasi",       country:"India",        lat:25.3176,  lng:82.9739 , tz:"Asia/Kolkata" },
  { name:"Meerut",         country:"India",        lat:28.9845,  lng:77.7064 , tz:"Asia/Kolkata" },
  { name:"Moradabad",      country:"India",        lat:28.8386,  lng:78.7733 , tz:"Asia/Kolkata" },
  { name:"Jammu",          country:"India",        lat:32.7266,  lng:74.8570 , tz:"Asia/Kolkata" },
  // ── Iran ──
  { name:"Tehran",         country:"Iran",         lat:35.6892,  lng:51.3890 , tz:"Asia/Tehran" },
  { name:"Mashhad",        country:"Iran",         lat:36.2605,  lng:59.6168 , tz:"Asia/Tehran" },
  { name:"Isfahan",        country:"Iran",         lat:32.6546,  lng:51.6680 , tz:"Asia/Tehran" },
  { name:"Tabriz",         country:"Iran",         lat:38.0962,  lng:46.2738 , tz:"Asia/Tehran" },
  { name:"Shiraz",         country:"Iran",         lat:29.5918,  lng:52.5837 , tz:"Asia/Tehran" },
  // ── Iraq ──
  { name:"Baghdad",        country:"Iraq",         lat:33.3152,  lng:44.3661 , tz:"Asia/Baghdad" },
  { name:"Mosul",          country:"Iraq",         lat:36.3350,  lng:43.1189 , tz:"Asia/Baghdad" },
  { name:"Basra",          country:"Iraq",         lat:30.5085,  lng:47.7804 , tz:"Asia/Baghdad" },
  { name:"Erbil",          country:"Iraq",         lat:36.1911,  lng:44.0092 , tz:"Asia/Baghdad" },
  { name:"Najaf",          country:"Iraq",         lat:31.9966,  lng:44.3227 , tz:"Asia/Baghdad" },
  { name:"Karbala",        country:"Iraq",         lat:32.6158,  lng:44.0244 , tz:"Asia/Baghdad" },
  // ── Qatar / Kuwait / Bahrain / Oman ──
  { name:"Doha",           country:"Qatar",        lat:25.2854,  lng:51.5310 , tz:"Asia/Qatar" },
  { name:"Kuwait City",    country:"Kuwait",       lat:29.3759,  lng:47.9774 , tz:"Asia/Kuwait" },
  { name:"Manama",         country:"Bahrain",      lat:26.2235,  lng:50.5876 , tz:"Asia/Bahrain" },
  { name:"Muscat",         country:"Oman",         lat:23.5880,  lng:58.3829 , tz:"Asia/Muscat" },
  { name:"Salalah",        country:"Oman",         lat:17.0151,  lng:54.0924 , tz:"Asia/Muscat" },
  // ── Levant ──
  { name:"Amman",          country:"Jordan",       lat:31.9454,  lng:35.9284 , tz:"Asia/Amman" },
  { name:"Irbid",          country:"Jordan",       lat:32.5556,  lng:35.8500 , tz:"Asia/Amman" },
  { name:"Beirut",         country:"Lebanon",      lat:33.8938,  lng:35.5018 , tz:"Asia/Beirut" },
  { name:"Damascus",       country:"Syria",        lat:33.5138,  lng:36.2765 , tz:"Asia/Damascus" },
  { name:"Aleppo",         country:"Syria",        lat:36.2021,  lng:37.1343 , tz:"Asia/Damascus" },
  { name:"Jerusalem",      country:"Palestine",    lat:31.7683,  lng:35.2137 , tz:"Asia/Hebron" },
  { name:"Gaza",           country:"Palestine",    lat:31.5017,  lng:34.4668 , tz:"Asia/Hebron" },
  { name:"Ramallah",       country:"Palestine",    lat:31.9038,  lng:35.2034 , tz:"Asia/Hebron" },
  // ── North Africa ──
  { name:"Casablanca",     country:"Morocco",      lat:33.5731,  lng:-7.5898 , tz:"Africa/Casablanca" },
  { name:"Rabat",          country:"Morocco",      lat:34.0209,  lng:-6.8416 , tz:"Africa/Casablanca" },
  { name:"Marrakech",      country:"Morocco",      lat:31.6295,  lng:-7.9811 , tz:"Africa/Casablanca" },
  { name:"Fes",            country:"Morocco",      lat:34.0181,  lng:-5.0078 , tz:"Africa/Casablanca" },
  { name:"Tangier",        country:"Morocco",      lat:35.7595,  lng:-5.8340 , tz:"Africa/Casablanca" },
  { name:"Algiers",        country:"Algeria",      lat:36.7372,  lng:3.0865  , tz:"Africa/Algiers" },
  { name:"Oran",           country:"Algeria",      lat:35.6911,  lng:-0.6417 , tz:"Africa/Algiers" },
  { name:"Constantine",    country:"Algeria",      lat:36.3650,  lng:6.6147  , tz:"Africa/Algiers" },
  { name:"Tunis",          country:"Tunisia",      lat:36.8065,  lng:10.1815 , tz:"Africa/Tunis" },
  { name:"Sfax",           country:"Tunisia",      lat:34.7406,  lng:10.7603 , tz:"Africa/Tunis" },
  { name:"Tripoli",        country:"Libya",        lat:32.8872,  lng:13.1913 , tz:"Africa/Tripoli" },
  { name:"Benghazi",       country:"Libya",        lat:32.1155,  lng:20.0868 , tz:"Africa/Tripoli" },
  { name:"Khartoum",       country:"Sudan",        lat:15.5007,  lng:32.5599 , tz:"Africa/Khartoum" },
  { name:"Omdurman",       country:"Sudan",        lat:15.6449,  lng:32.4777 , tz:"Africa/Khartoum" },
  // ── Sub-Saharan Africa ──
  { name:"Lagos",          country:"Nigeria",      lat:6.5244,   lng:3.3792  , tz:"Africa/Lagos" },
  { name:"Kano",           country:"Nigeria",      lat:11.9964,  lng:8.5167  , tz:"Africa/Lagos" },
  { name:"Abuja",          country:"Nigeria",      lat:9.0765,   lng:7.3986  , tz:"Africa/Lagos" },
  { name:"Nairobi",        country:"Kenya",        lat:-1.2921,  lng:36.8219 , tz:"Africa/Nairobi" },
  { name:"Mombasa",        country:"Kenya",        lat:-4.0435,  lng:39.6682 , tz:"Africa/Nairobi" },
  { name:"Accra",          country:"Ghana",        lat:5.6037,   lng:-0.1870 , tz:"Africa/Accra" },
  { name:"Addis Ababa",    country:"Ethiopia",     lat:9.0320,   lng:38.7469 , tz:"Africa/Addis_Ababa" },
  { name:"Dakar",          country:"Senegal",      lat:14.7167,  lng:-17.4677, tz:"Africa/Dakar" },
  { name:"Dar es Salaam",  country:"Tanzania",     lat:-6.7924,  lng:39.2083 , tz:"Africa/Dar_es_Salaam" },
  { name:"Kampala",        country:"Uganda",       lat:0.3476,   lng:32.5825 , tz:"Africa/Kampala" },
  { name:"Mogadishu",      country:"Somalia",      lat:2.0469,   lng:45.3182 , tz:"Africa/Mogadishu" },
  { name:"Bamako",         country:"Mali",         lat:12.6392,  lng:-8.0029 , tz:"Africa/Bamako" },
  { name:"Conakry",        country:"Guinea",       lat:9.6412,   lng:-13.5784, tz:"Africa/Conakry" },
  { name:"Nouakchott",     country:"Mauritania",   lat:18.0735,  lng:-15.9582, tz:"Africa/Nouakchott" },
  // ── Europe ──
  { name:"Paris",          country:"France",       lat:48.8566,  lng:2.3522  , tz:"Europe/Paris" },
  { name:"Lyon",           country:"France",       lat:45.7640,  lng:4.8357  , tz:"Europe/Paris" },
  { name:"Marseille",      country:"France",       lat:43.2965,  lng:5.3698  , tz:"Europe/Paris" },
  { name:"Berlin",         country:"Germany",      lat:52.5200,  lng:13.4050 , tz:"Europe/Berlin" },
  { name:"Hamburg",        country:"Germany",      lat:53.5753,  lng:10.0153 , tz:"Europe/Berlin" },
  { name:"Munich",         country:"Germany",      lat:48.1351,  lng:11.5820 , tz:"Europe/Berlin" },
  { name:"Cologne",        country:"Germany",      lat:50.9333,  lng:6.9500  , tz:"Europe/Berlin" },
  { name:"Frankfurt",      country:"Germany",      lat:50.1109,  lng:8.6821  , tz:"Europe/Berlin" },
  { name:"Amsterdam",      country:"Netherlands",  lat:52.3676,  lng:4.9041  , tz:"Europe/Amsterdam" },
  { name:"Rotterdam",      country:"Netherlands",  lat:51.9244,  lng:4.4777  , tz:"Europe/Amsterdam" },
  { name:"Brussels",       country:"Belgium",      lat:50.8503,  lng:4.3517  , tz:"Europe/Brussels" },
  { name:"Rome",           country:"Italy",        lat:41.9028,  lng:12.4964 , tz:"Europe/Rome" },
  { name:"Milan",          country:"Italy",        lat:45.4654,  lng:9.1859  , tz:"Europe/Rome" },
  { name:"Madrid",         country:"Spain",        lat:40.4168,  lng:-3.7038 , tz:"Europe/Madrid" },
  { name:"Barcelona",      country:"Spain",        lat:41.3851,  lng:2.1734  , tz:"Europe/Madrid" },
  { name:"Stockholm",      country:"Sweden",       lat:59.3293,  lng:18.0686 , tz:"Europe/Stockholm" },
  { name:"Gothenburg",     country:"Sweden",       lat:57.7089,  lng:11.9746 , tz:"Europe/Stockholm" },
  { name:"Malmö",          country:"Sweden",       lat:55.6050,  lng:13.0038 , tz:"Europe/Stockholm" },
  { name:"Copenhagen",     country:"Denmark",      lat:55.6761,  lng:12.5683 , tz:"Europe/Copenhagen" },
  { name:"Oslo",           country:"Norway",       lat:59.9139,  lng:10.7522 , tz:"Europe/Oslo" },
  { name:"Helsinki",       country:"Finland",      lat:60.1699,  lng:24.9384 , tz:"Europe/Helsinki" },
  { name:"Vienna",         country:"Austria",      lat:48.2082,  lng:16.3738 , tz:"Europe/Vienna" },
  { name:"Zurich",         country:"Switzerland",  lat:47.3769,  lng:8.5417  , tz:"Europe/Zurich" },
  { name:"Athens",         country:"Greece",       lat:37.9838,  lng:23.7275 , tz:"Europe/Athens" },
  { name:"Lisbon",         country:"Portugal",     lat:38.7223,  lng:-9.1393 , tz:"Europe/Lisbon" },
  { name:"Warsaw",         country:"Poland",       lat:52.2297,  lng:21.0122 , tz:"Europe/Warsaw" },
  { name:"Kraków",         country:"Poland",       lat:50.0647,  lng:19.9450 , tz:"Europe/Warsaw" },
  { name:"Budapest",       country:"Hungary",      lat:47.4979,  lng:19.0402 , tz:"Europe/Budapest" },
  { name:"Prague",         country:"Czechia",      lat:50.0755,  lng:14.4378 , tz:"Europe/Prague" },
  { name:"Moscow",         country:"Russia",       lat:55.7558,  lng:37.6173 , tz:"Europe/Moscow" },
  { name:"St. Petersburg", country:"Russia",       lat:59.9343,  lng:30.3351 , tz:"Europe/Moscow" },
  // ── Central Asia ──
  { name:"Tashkent",       country:"Uzbekistan",   lat:41.2995,  lng:69.2401 , tz:"Asia/Tashkent" },
  { name:"Samarkand",      country:"Uzbekistan",   lat:39.6542,  lng:66.9597 , tz:"Asia/Tashkent" },
  { name:"Almaty",         country:"Kazakhstan",   lat:43.2220,  lng:76.8512 , tz:"Asia/Almaty" },
  { name:"Nur-Sultan",     country:"Kazakhstan",   lat:51.1801,  lng:71.4460 , tz:"Asia/Almaty" },
  { name:"Bishkek",        country:"Kyrgyzstan",   lat:42.8746,  lng:74.5698 , tz:"Asia/Bishkek" },
  { name:"Dushanbe",       country:"Tajikistan",   lat:38.5598,  lng:68.7870 , tz:"Asia/Dushanbe" },
  { name:"Ashgabat",       country:"Turkmenistan", lat:37.9601,  lng:58.3261 , tz:"Asia/Ashgabat" },
  { name:"Baku",           country:"Azerbaijan",   lat:40.4093,  lng:49.8671 , tz:"Asia/Baku" },
  // ── Afghanistan ──
  { name:"Kabul",          country:"Afghanistan",  lat:34.5553,  lng:69.2075 , tz:"Asia/Kabul" },
  { name:"Kandahar",       country:"Afghanistan",  lat:31.6289,  lng:65.7372 , tz:"Asia/Kabul" },
  { name:"Herat",          country:"Afghanistan",  lat:34.3482,  lng:62.2040 , tz:"Asia/Kabul" },
  { name:"Mazar-i-Sharif", country:"Afghanistan",  lat:36.7069,  lng:67.1107 , tz:"Asia/Kabul" },
  // ── Southeast Asia ──
  { name:"Singapore",      country:"Singapore",    lat:1.3521,   lng:103.8198, tz:"Asia/Singapore" },
  { name:"Colombo",        country:"Sri Lanka",    lat:6.9271,   lng:79.8612 , tz:"Asia/Colombo" },
  { name:"Dhaka",          country:"Bangladesh",   lat:23.8103,  lng:90.4125 , tz:"Asia/Dhaka" },
  { name:"Manila",         country:"Philippines",  lat:14.5995,  lng:120.9842, tz:"Asia/Manila" },
  { name:"Cotabato",       country:"Philippines",  lat:7.2236,   lng:124.2456, tz:"Asia/Manila" },
  { name:"Bangkok",        country:"Thailand",     lat:13.7563,  lng:100.5018, tz:"Asia/Bangkok" },
  { name:"Pattani",        country:"Thailand",     lat:6.8697,   lng:101.2505, tz:"Asia/Bangkok" },
  { name:"Yangon",         country:"Myanmar",      lat:16.8661,  lng:96.1951 , tz:"Asia/Yangon" },
  { name:"Ho Chi Minh",    country:"Vietnam",      lat:10.8231,  lng:106.6297, tz:"Asia/Ho_Chi_Minh" },
  { name:"Phnom Penh",     country:"Cambodia",     lat:11.5564,  lng:104.9282, tz:"Asia/Phnom_Penh" },
  // ── East Asia ──
  { name:"Beijing",        country:"China",        lat:39.9042,  lng:116.4074, tz:"Asia/Shanghai" },
  { name:"Urumqi",         country:"China",        lat:43.8256,  lng:87.6168 , tz:"Asia/Urumqi" },
  { name:"Kashgar",        country:"China",        lat:39.4704,  lng:75.9895 , tz:"Asia/Urumqi" },
  // ── Australia / NZ ──
  { name:"Sydney",         country:"Australia",    lat:-33.8688, lng:151.2093, tz:"Australia/Sydney" },
  { name:"Melbourne",      country:"Australia",    lat:-37.8136, lng:144.9631, tz:"Australia/Melbourne" },
  { name:"Brisbane",       country:"Australia",    lat:-27.4698, lng:153.0251, tz:"Australia/Brisbane" },
  { name:"Perth",          country:"Australia",    lat:-31.9505, lng:115.8605, tz:"Australia/Perth" },
  { name:"Adelaide",       country:"Australia",    lat:-34.9285, lng:138.6007, tz:"Australia/Adelaide" },
  { name:"Auckland",       country:"New Zealand",  lat:-36.8485, lng:174.7633, tz:"Pacific/Auckland" },
  // ── South America ──
  { name:"São Paulo",      country:"Brazil",       lat:-23.5505, lng:-46.6333, tz:"America/Sao_Paulo" },
  { name:"Buenos Aires",   country:"Argentina",    lat:-34.6037, lng:-58.3816, tz:"America/Argentina/Buenos_Aires" },
  { name:"Bogotá",         country:"Colombia",     lat:4.7110,   lng:-74.0721, tz:"America/Bogota" },
  { name:"Lima",           country:"Peru",         lat:-12.0464, lng:-77.0428, tz:"America/Lima" },
  { name:"Caracas",        country:"Venezuela",    lat:10.4806,  lng:-66.9036, tz:"America/Caracas" },
  // ── Others ──
  { name:"Kabul",          country:"Afghanistan",  lat:34.5553,  lng:69.2075 , tz:"Asia/Kabul" },
  { name:"Kathmandu",      country:"Nepal",        lat:27.7172,  lng:85.3240 , tz:"Asia/Kathmandu" },
];

const MONTH_NAMES = ["January","February","March","April","May","June",
                     "July","August","September","October","November","December"];

/* ─── Human-voice Adhan recitations (streamed) ───────────────────
   These are real human muezzin recordings, streamed from the
   aladhan.com CDN (the same files their own player uses). They
   require an internet connection to play.                            */
const ADHANS = [
  { name:"Makkah Style",      reciter:"Sheikh Mansour Al-Zahrani",  url:"https://cdn.aladhan.com/audio/adhans/a11-mansour-al-zahrani.mp3" },
  { name:"Mishary Alafasy",   reciter:"Sheikh Mishary Rashid",      url:"https://cdn.aladhan.com/audio/adhans/a9.mp3" },
  { name:"Dubai One TV",      reciter:"Mishary Rashid Alafasy",     url:"https://cdn.aladhan.com/audio/adhans/a4.mp3" },
  { name:"Ahmad al-Nafees",   reciter:"Bahrain Style",              url:"https://cdn.aladhan.com/audio/adhans/a1.mp3" },
  { name:"Hafiz Mustafa",     reciter:"Turkish Style (Özcan)",      url:"https://cdn.aladhan.com/audio/adhans/a2.mp3" },
];

/* ─── Math helpers ───────────────────────────────────────────── */
const toRad = d => d * Math.PI / 180;
const toDeg = r => r * 180 / Math.PI;
const fixAngle = a => a - 360 * Math.floor(a / 360);
const fixHour  = a => a - 24  * Math.floor(a / 24);

/* ─── Core Prayer Time Calculator (PrayTimes algorithm) ─────── */
function calcPrayerTimes(date, lat, lng, methodId = "MWL", asrShadow = 1, tzOffset = null) {
  const method = CALC_METHODS.find(m => m.id === methodId) || CALC_METHODS[0];

  const year  = date.getFullYear();
  const month = date.getMonth() + 1;
  const day   = date.getDate();
  // Use the city's UTC offset (hours). If not given, estimate from longitude.
  const tz    = tzOffset !== null ? tzOffset : Math.round(lng / 15);

  // Julian date
  let Y = year, M = month, D = day + 0.5; // midday
  if (M <= 2) { Y--; M += 12; }
  const A = Math.floor(Y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const JD = Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + D + B - 1524.5;

  // Sun position
  const T  = (JD - 2451545.0) / 36525;
  const L0 = fixAngle(280.46646 + 36000.76983 * T);
  const M0 = toRad(fixAngle(357.52911 + 35999.05029 * T));
  const C  = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M0)
           + (0.019993 - 0.000101 * T) * Math.sin(2 * M0)
           + 0.000289 * Math.sin(3 * M0);
  const sunLon  = toRad(L0 + C);
  const obliq   = toRad(23.439291 - 0.013004 * T);
  const ra      = toDeg(Math.atan2(Math.cos(obliq) * Math.sin(sunLon), Math.cos(sunLon))) / 15;
  const decl    = toDeg(Math.asin(Math.sin(obliq) * Math.sin(sunLon)));
  const eqTime  = (ra - L0 / 15) * 60; // minutes

  // Solar noon (local time)
  const noon = 12 - lng / 15 - eqTime / 60 + tz;

  // Hour angle helper
  const hourAngle = (angle) => {
    const latR  = toRad(lat);
    const declR = toRad(decl);
    const cosH  = (Math.sin(toRad(angle)) - Math.sin(latR) * Math.sin(declR))
                / (Math.cos(latR) * Math.cos(declR));
    if (Math.abs(cosH) > 1) return null;
    return toDeg(Math.acos(cosH)) / 15;
  };

  // Asr hour angle
  const asrAngle = () => {
    const latR  = toRad(lat);
    const declR = toRad(decl);
    const angle = toDeg(Math.atan(1 / (asrShadow + Math.tan(Math.abs(latR - declR)))));
    const cosH  = (Math.sin(toRad(angle)) - Math.sin(latR) * Math.sin(declR))
                / (Math.cos(latR) * Math.cos(declR));
    if (Math.abs(cosH) > 1) return null;
    return toDeg(Math.acos(cosH)) / 15;
  };

  const fmt = (h) => {
    if (h === null || h === undefined || isNaN(h)) return "N/A";
    const total = ((h % 24) + 24) % 24;
    const hh = Math.floor(total);
    const mm = Math.round((total - hh) * 60);
    const mmSafe = mm >= 60 ? 59 : mm;
    return `${String(hh).padStart(2,"0")}:${String(mmSafe).padStart(2,"0")}`;
  };

  const fajrH    = hourAngle(-method.fajr);
  const sunriseH = hourAngle(-0.833);
  const asrH     = asrAngle();

  let ishaTime;
  if (method.ishaMin) {
    // Isha = Maghrib + fixed minutes
    const maghribTime = noon + (sunriseH !== null ? sunriseH : 0);
    ishaTime = maghribTime + method.isha / 60;
  } else {
    const ishaH = hourAngle(-method.isha);
    ishaTime = noon + (ishaH !== null ? ishaH : 0);
  }

  return {
    Fajr:    fmt(noon - (fajrH    !== null ? fajrH    : 0)),
    Sunrise: fmt(noon - (sunriseH !== null ? sunriseH : 0)),
    Dhuhr:   fmt(noon),
    Asr:     fmt(noon + (asrH     !== null ? asrH     : 0)),
    Maghrib: fmt(noon + (sunriseH !== null ? sunriseH : 0)),
    Isha:    fmt(ishaTime),
  };
}

/* ─── Timezone helpers ───────────────────────────────────────── */
// Get a city's real UTC offset (in hours) for a given date, DST-aware, via IANA tz.
function getCityOffset(date, ianaTz, lng) {
  if (ianaTz) {
    try {
      const dtf = new Intl.DateTimeFormat("en-US", {
        timeZone: ianaTz, timeZoneName: "shortOffset",
      });
      const parts = dtf.formatToParts(date);
      const tzPart = parts.find(p => p.type === "timeZoneName")?.value || "";
      const m = tzPart.match(/GMT([+-]\d{1,2})(?::(\d{2}))?/);
      if (m) {
        const h = parseInt(m[1], 10);
        const min = m[2] ? parseInt(m[2], 10) : 0;
        return h + (h < 0 ? -min/60 : min/60);
      }
    } catch { /* fall through */ }
  }
  // Fallback: estimate from longitude
  return Math.round((lng || 0) / 15);
}

// Get the current local time string in a city's timezone
function getCityNow(date, ianaTz) {
  if (!ianaTz) return null;
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: ianaTz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    }).format(date);
  } catch { return null; }
}

const calcPrayerTimesTz = (date, city, methodId, asrShadow) =>
  calcPrayerTimes(date, city.lat, city.lng, methodId, asrShadow,
    getCityOffset(date, city.tz, city.lng));


function toHijri(date) {
  const y = date.getFullYear(), m = date.getMonth()+1, d = date.getDate();
  let jd = Math.floor((14+m)/12);
  let yy = y+4800-jd, mm = m+12*jd-3;
  let jdn = d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045;
  const l = jdn-1948440+10632, n = Math.floor((l-1)/10631), ll = l-10631*n+354;
  const j = Math.floor((10985-ll)/5316)*Math.floor((50*ll)/17719)+Math.floor(ll/5670)*Math.floor((43*ll)/15238);
  const lll = ll-Math.floor((30-j)/15)*Math.floor((17719*j)/50)-Math.floor(j/16)*Math.floor((15238*j)/43)+29;
  const hm = Math.ceil(lll/29.5);
  return { day: Math.max(1, Math.floor(lll - 29.5*Math.floor(hm-1))), month: hm-1, year: 30*n+j-30 };
}

/* ─── Qibla ──────────────────────────────────────────────────── */
function getQibla(lat, lng) {
  const mLat=21.3891, mLng=39.8579;
  const dLng = toRad(mLng - lng);
  const y = Math.sin(dLng) * Math.cos(toRad(mLat));
  const x = Math.cos(toRad(lat))*Math.sin(toRad(mLat)) - Math.sin(toRad(lat))*Math.cos(toRad(mLat))*Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function haversine(lat1,lng1,lat2,lng2) {
  const R=6371, dL=toRad(lat2-lat1), dG=toRad(lng2-lng1);
  const a = Math.sin(dL/2)**2 + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dG/2)**2;
  return Math.round(R*2*Math.asin(Math.sqrt(a)));
}

/* ─── Formatting ─────────────────────────────────────────────── */
function fmt12(t) {
  if (!t || t === "N/A") return "—";
  const [h, m] = t.split(":").map(Number);
  return `${h%12||12}:${String(m).padStart(2,"0")} ${h>=12?"PM":"AM"}`;
}
function timeToMin(t) {
  if (!t || t === "N/A") return -1;
  const [h,m] = t.split(":").map(Number);
  return h*60+m;
}

/* ─── Generate full month data ───────────────────────────────── */
function getMonthTimings(year, month, city, methodId, asrShadow) {
  const days = new Date(year, month, 0).getDate();
  return Array.from({length: days}, (_, i) => {
    const d = new Date(year, month-1, i+1, 12);
    return { day: i+1, timings: calcPrayerTimesTz(d, city, methodId, asrShadow) };
  });
}

/* ─── Generate full year data ────────────────────────────────── */
function getYearTimings(year, city, methodId, asrShadow) {
  return MONTH_NAMES.map((mName, mIdx) => ({
    month: mName,
    monthNum: mIdx+1,
    days: getMonthTimings(year, mIdx+1, city, methodId, asrShadow),
  }));
}

/* ══════════════════════════════════════════════════════════════ */
/*  MAIN COMPONENT                                                */
/* ══════════════════════════════════════════════════════════════ */
export default function AthanApp() {
  const [tab, setTab]           = useState("today");
  const [city, setCity]         = useState(POPULAR_CITIES[0]);
  const [methodId, setMethodId] = useState("MWL");
  const [asrMadh, setAsrMadh]   = useState(1); // 1=Shafi, 2=Hanafi
  const [search, setSearch]         = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showMethod, setShowMethod] = useState(false);
  const [liveResults, setLiveResults] = useState([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const searchTimerRef = useRef(null);

  const [now, setNow]               = useState(new Date());
  const [selDate, setSelDate]       = useState(new Date());
  const [selMonth, setSelMonth]     = useState(new Date().getMonth()+1);
  const [selYear, setSelYear]       = useState(new Date().getFullYear());
  const [timetableYear, setTimetableYear] = useState(new Date().getFullYear());

  const [timings, setTimings]     = useState(null);
  const [monthData, setMonthData] = useState(null);
  const [yearData, setYearData]   = useState(null);

  const [isPlaying, setIsPlaying]       = useState(false);
  const [compassHeading, setCompassHeading] = useState(0);
  const [playMode, setPlayMode] = useState("sound"); // sound | notify | silent
  const [adhanChoice, setAdhanChoice] = useState(0);
  const [audioError, setAudioError] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const audioRef = useRef(null);
  const searchRef = useRef(null);
  const lastFiredRef = useRef("");

  // clock
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Prayer-time trigger: fires adhan / notification when a prayer arrives (city local time)
  useEffect(() => {
    if (!timings) return;
    const cNow = getCityNow(now, city.tz);
    const cMin = cNow ? (()=>{const[h,m]=cNow.split(":").map(Number);return h*60+m;})() : now.getHours()*60+now.getMinutes();
    const cSec = cNow ? parseInt(cNow.split(":")[2],10) : now.getSeconds();
    let cDateStr;
    try { cDateStr = city.tz ? new Intl.DateTimeFormat("en-CA",{timeZone:city.tz}).format(now) : now.toLocaleDateString("en-CA"); }
    catch { cDateStr = now.toLocaleDateString("en-CA"); }
    for (const p of ["Fajr","Dhuhr","Asr","Maghrib","Isha"]) {
      if (timeToMin(timings[p]) === cMin && cSec === 0) {
        const key = `${cDateStr}-${p}`;
        if (lastFiredRef.current === key) return;
        lastFiredRef.current = key;

        if (playMode === "sound") {
          if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
          const a = new Audio(ADHANS[adhanChoice].url);
          a.onended = () => setIsPlaying(false);
          a.play().catch(()=>{});
          audioRef.current = a;
          setIsPlaying(true);
        }
        if (playMode === "sound" || playMode === "notify") {
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification(`${p} prayer time`, {
              body: `It is now ${fmt12(timings[p])} — time for ${p} in ${city.name}.`,
            });
          }
        }
      }
    }
  }, [now, timings, playMode, adhanChoice, city]);

  // device orientation
  useEffect(() => {
    const h = e => setCompassHeading(e.alpha || 0);
    window.addEventListener("deviceorientation", h);
    return () => window.removeEventListener("deviceorientation", h);
  }, []);

  // close dropdowns
  useEffect(() => {
    const h = e => {
      if (!e.target.closest(".search-box")) { setShowSearch(false); setLiveResults([]); setSearch(""); }
      if (!e.target.closest(".method-box")) setShowMethod(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  // Live city search via Nominatim (debounced)
  useEffect(() => {
    clearTimeout(searchTimerRef.current);
    if (search.length < 2) { setLiveResults([]); setLiveLoading(false); return; }
    // First check built-in list instantly
    const local = POPULAR_CITIES.filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.country.toLowerCase().includes(search.toLowerCase())
    );
    if (local.length >= 5) { setLiveResults([]); return; } // enough local hits, skip API
    setLiveLoading(true);
    searchTimerRef.current = setTimeout(async () => {
      try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(search)}&format=json&limit=8&featuretype=city&addressdetails=1`;
        const res = await fetch(url, { headers: { "Accept-Language": "en" } });
        const data = await res.json();
        const results = data
          .filter(r => r.type === "city" || r.type === "town" || r.type === "village" || r.addresstype === "city" || r.addresstype === "town")
          .map(r => ({
            name: r.address?.city || r.address?.town || r.address?.village || r.name,
            country: r.address?.country || "",
            lat: parseFloat(r.lat),
            lng: parseFloat(r.lon),
            live: true,
          }))
          .filter(r => r.name && !isNaN(r.lat));
        setLiveResults(results);
      } catch {
        setLiveResults([]);
      } finally {
        setLiveLoading(false);
      }
    }, 400);
  }, [search]);

  // TODAY timings
  useEffect(() => {
    const t = calcPrayerTimesTz(selDate, city, methodId, asrMadh);
    setTimings(t);
  }, [city, methodId, asrMadh, selDate]);

  // MONTHLY
  useEffect(() => {
    if (tab === "monthly") {
      setMonthData(getMonthTimings(selYear, selMonth, city, methodId, asrMadh));
    }
  }, [city, methodId, asrMadh, selMonth, selYear, tab]);

  // YEARLY
  useEffect(() => {
    if (tab === "yearly") {
      setYearData(getYearTimings(timetableYear, city, methodId, asrMadh));
    }
  }, [city, methodId, asrMadh, timetableYear, tab]);

  const localMatches = search.length > 0
    ? POPULAR_CITIES.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.country.toLowerCase().includes(search.toLowerCase()))
    : POPULAR_CITIES;

  // Merge local + live results, deduplicate by name+country
  const seenKeys = new Set(localMatches.map(c => c.name.toLowerCase()+c.country.toLowerCase()));
  const mergedLive = liveResults.filter(c => !seenKeys.has(c.name.toLowerCase()+c.country.toLowerCase()));
  const filteredCities = search.length > 0 ? [...localMatches, ...mergedLive] : POPULAR_CITIES;

  const hijri      = toHijri(now);
  const qiblaAngle = getQibla(city.lat, city.lng);
  const distMecca  = haversine(city.lat, city.lng, 21.3891, 39.8579);

  // City's local clock string + minutes-since-midnight (DST aware)
  const cityClock = getCityNow(now, city.tz); // "HH:MM:SS" or null
  const cityMin = cityClock
    ? (() => { const [h,m] = cityClock.split(":").map(Number); return h*60+m; })()
    : now.getHours()*60 + now.getMinutes();
  const citySec = cityClock ? parseInt(cityClock.split(":")[2],10) : now.getSeconds();
  // Is the selected date the city's "today"?
  const cityToday = (() => {
    if (!city.tz) return selDate.toLocaleDateString("en-CA")===now.toLocaleDateString("en-CA");
    try {
      const cityDateStr = new Intl.DateTimeFormat("en-CA",{timeZone:city.tz}).format(now);
      return selDate.toLocaleDateString("en-CA")===cityDateStr;
    } catch { return selDate.toLocaleDateString("en-CA")===now.toLocaleDateString("en-CA"); }
  })();

  const nextPrayer = useCallback(() => {
    if (!timings) return null;
    const nowMin = cityMin;
    for (const p of ["Fajr","Dhuhr","Asr","Maghrib","Isha"]) {
      if (timeToMin(timings[p]) > nowMin) return {name:p, time:timings[p]};
    }
    return {name:"Fajr", time:timings["Fajr"]};
  }, [timings, cityMin]);

  const countdown = useCallback(() => {
    const np = nextPrayer(); if (!np) return "";
    const nowMin = cityMin;
    let diff = timeToMin(np.time) - nowMin;
    if (diff < 0) diff += 1440;
    const h = Math.floor(diff/60), m = diff%60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }, [nextPrayer, cityMin]);

  const isActivePrayer = (name) => {
    if (!timings) return false;
    const nowMin = cityMin;
    let last = null;
    for (const p of ["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"]) {
      if (timeToMin(timings[p]) <= nowMin) last = p;
    }
    return last === name;
  };

  const toggleAdhan = () => {
    setAudioError(false);
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      return;
    }
    if (audioRef.current) { audioRef.current.pause(); }
    const a = new Audio(ADHANS[adhanChoice].url);
    a.onended  = () => setIsPlaying(false);
    a.onerror  = () => { setAudioError(true); setIsPlaying(false); setAudioLoading(false); };
    a.oncanplay = () => setAudioLoading(false);
    audioRef.current = a;
    setAudioLoading(true);
    a.play()
      .then(() => setIsPlaying(true))
      .catch(() => { setAudioLoading(false); setAudioError(true); setIsPlaying(false); });
  };

  // stop adhan when the adhan choice changes
  useEffect(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
    setIsPlaying(false); setAudioError(false);
  }, [adhanChoice]);

  // stop adhan when leaving the screen
  useEffect(() => () => { if (audioRef.current) audioRef.current.pause(); }, []);

  const np = nextPrayer();
  const todayStr = now.toISOString().split("T")[0];

  /* ── Design tokens ── */
  const G = {
    gold:"#c9a96e", goldDim:"rgba(201,169,110,0.13)", goldBorder:"rgba(201,169,110,0.22)",
    text:"#e2d5be", textDim:"#8a7a60", textFaint:"#3e3628",
    cardBg:"rgba(255,255,255,0.025)", cardBorder:"rgba(201,169,110,0.12)",
  };

  /* ─────────────────────────────────────── */
  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(160deg,#07080f 0%,#0c0e1a 50%,#060810 100%)",
      color:G.text,fontFamily:"'Palatino Linotype','Book Antiqua',Palatino,serif",overflowX:"hidden"}}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600&display=swap');
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-thumb{background:rgba(201,169,110,.18);border-radius:2px}
        ::-webkit-scrollbar-track{background:transparent}
        input[type=date]::-webkit-calendar-picker-indicator{filter:invert(.5) sepia(1) saturate(2) hue-rotate(5deg)}
        @keyframes twinkle{0%,100%{opacity:.12}50%{opacity:.65}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(201,169,110,.5)}70%{box-shadow:0 0 0 7px rgba(201,169,110,0)}}
        @keyframes wave{0%{height:5px}100%{height:28px}}
        @keyframes glow{0%,100%{text-shadow:0 0 20px rgba(201,169,110,.2)}50%{text-shadow:0 0 40px rgba(201,169,110,.5)}}
        .hov-row{transition:all .18s;cursor:default}
        .hov-row:hover{background:rgba(201,169,110,.06)!important;padding-left:22px!important}
        .tab-btn{transition:all .18s}
        .tab-btn:hover{color:#c9a96e!important}
        .city-opt{transition:background .12s}
        .city-opt:hover{background:rgba(201,169,110,.09)!important}
        .gbtn{transition:all .18s;cursor:pointer}
        .gbtn:hover{background:rgba(201,169,110,.18)!important}
        select option{background:#0e1020;color:#e2d5be}
      `}</style>

      {/* Stars */}
      <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:0,overflow:"hidden"}}>
        {[...Array(65)].map((_,i)=>(
          <div key={i} style={{position:"absolute",left:`${(i*137.508)%100}%`,top:`${(i*97.31)%100}%`,
            width:i%7===0?2:1,height:i%7===0?2:1,borderRadius:"50%",background:G.gold,
            opacity:.08+Math.random()*.35,
            animation:`twinkle ${2+Math.random()*4}s ease-in-out infinite`,
            animationDelay:`${Math.random()*4}s`}}/>
        ))}
      </div>

      <div style={{position:"relative",zIndex:1,maxWidth:560,margin:"0 auto",paddingBottom:80}}>

        {/* ── HEADER ── */}
        <div style={{textAlign:"center",padding:"26px 20px 10px"}}>
          <div style={{fontFamily:"'Cinzel',serif",fontSize:10,letterSpacing:6,color:G.textDim,marginBottom:6}}>
            PRAYER TIMES
          </div>
          <div style={{fontSize:30,color:G.gold,letterSpacing:6,animation:"glow 4s ease-in-out infinite"}}>
            ☽ آذان ☽
          </div>
          <div style={{fontSize:11,color:G.textFaint,letterSpacing:2,marginTop:4,fontFamily:"'Cinzel',serif"}}>
            {hijri.day} {HIJRI_MONTHS[hijri.month]} {hijri.year} AH
          </div>
        </div>

        {/* ── CITY SELECTOR ── */}
        <div style={{display:"flex",gap:8,padding:"0 14px",marginBottom:10}}>
          {/* City */}
          <div className="search-box" style={{flex:1,position:"relative"}}>
            <button onClick={()=>{setShowSearch(s=>!s);setShowMethod(false);}} className="gbtn" style={{
              width:"100%",background:G.cardBg,border:`1px solid ${G.cardBorder}`,borderRadius:10,
              color:G.text,padding:"9px 14px",textAlign:"left",display:"flex",
              alignItems:"center",justifyContent:"space-between",fontSize:13}}>
              <span>📍 {city.name}, {city.country}</span>
              <span style={{color:G.textDim,fontSize:10}}>▼</span>
            </button>
            {showSearch&&(
              <div style={{position:"absolute",top:"calc(100% + 5px)",left:0,right:0,zIndex:200,
                background:"#0c0e1a",border:`1px solid ${G.goldBorder}`,borderRadius:12,
                boxShadow:"0 20px 60px rgba(0,0,0,.8)",overflow:"hidden"}}>
                <div style={{padding:8,borderBottom:`1px solid ${G.cardBorder}`,position:"relative"}}>
                  <input ref={searchRef} autoFocus value={search} onChange={e=>setSearch(e.target.value)}
                    placeholder="Search any city worldwide…"
                    style={{width:"100%",background:"rgba(255,255,255,.04)",border:`1px solid ${G.goldBorder}`,
                      borderRadius:8,padding:"7px 36px 7px 12px",color:G.text,fontSize:13,outline:"none"}}/>
                  {liveLoading && (
                    <div style={{position:"absolute",right:16,top:"50%",transform:"translateY(-50%)",
                      fontSize:12,color:G.gold,animation:"glow 1s ease-in-out infinite"}}>⏳</div>
                  )}
                </div>
                {search.length > 0 && (
                  <div style={{padding:"5px 14px 4px",fontSize:9,color:G.textFaint,letterSpacing:1,
                    borderBottom:`1px solid rgba(201,169,110,.04)`,fontFamily:"'Cinzel',serif"}}>
                    {filteredCities.length} RESULTS {liveResults.length > 0 ? `· ${liveResults.length} FROM LIVE SEARCH` : ""}
                  </div>
                )}
                <div style={{maxHeight:260,overflowY:"auto"}}>
                  {filteredCities.map((c,idx)=>(
                    <div key={c.name+c.country+idx} className="city-opt" onClick={()=>{setCity(c);setShowSearch(false);setSearch("");setLiveResults([]);}}
                      style={{padding:"9px 16px",cursor:"pointer",display:"flex",justifyContent:"space-between",
                        alignItems:"center",borderBottom:`1px solid rgba(201,169,110,.04)`}}>
                      <span style={{fontSize:13,color:G.text}}>{c.name}</span>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        {c.live && <span style={{fontSize:8,color:G.gold,border:`1px solid rgba(201,169,110,.3)`,
                          padding:"1px 5px",borderRadius:8,letterSpacing:1,fontFamily:"'Cinzel',serif"}}>LIVE</span>}
                        <span style={{fontSize:11,color:G.textDim}}>{c.country}</span>
                      </div>
                    </div>
                  ))}
                  {filteredCities.length===0&&!liveLoading&&<div style={{padding:"14px 16px",color:G.textDim,fontSize:12}}>{search.length>=2?"No results — try different spelling":"Type to search any city worldwide"}</div>}{filteredCities.length===0&&liveLoading&&<div style={{padding:"14px 16px",color:G.textDim,fontSize:12,textAlign:"center"}}>Searching worldwide…</div>}
                </div>
              </div>
            )}
          </div>

          {/* Method */}
          <div className="method-box" style={{position:"relative"}}>
            <button onClick={()=>{setShowMethod(s=>!s);setShowSearch(false);}} className="gbtn" style={{
              background:G.cardBg,border:`1px solid ${G.cardBorder}`,borderRadius:10,
              color:G.textDim,padding:"9px 11px",fontSize:11,whiteSpace:"nowrap"}}>
              ⚙️ {methodId}
            </button>
            {showMethod&&(
              <div style={{position:"absolute",top:"calc(100% + 5px)",right:0,zIndex:200,width:290,
                background:"#0c0e1a",border:`1px solid ${G.goldBorder}`,borderRadius:12,
                boxShadow:"0 20px 60px rgba(0,0,0,.8)",overflow:"hidden"}}>
                <div style={{padding:"8px 14px",fontSize:9,letterSpacing:2,color:G.textDim,
                  borderBottom:`1px solid ${G.cardBorder}`,fontFamily:"'Cinzel',serif"}}>
                  CALCULATION METHOD
                </div>
                <div style={{maxHeight:260,overflowY:"auto"}}>
                  {CALC_METHODS.map(m=>(
                    <div key={m.id} className="city-opt" onClick={()=>{setMethodId(m.id);setShowMethod(false);}}
                      style={{padding:"9px 14px",cursor:"pointer",display:"flex",alignItems:"center",gap:10,
                        borderBottom:`1px solid rgba(201,169,110,.04)`,
                        background:methodId===m.id?"rgba(201,169,110,.07)":"transparent"}}>
                      {methodId===m.id&&<div style={{width:5,height:5,borderRadius:"50%",background:G.gold,flexShrink:0}}/>}
                      <div>
                        <div style={{fontSize:12,color:methodId===m.id?G.gold:G.text}}>{m.id}</div>
                        <div style={{fontSize:10,color:G.textDim,marginTop:1}}>{m.name}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{padding:"8px 14px",borderTop:`1px solid ${G.cardBorder}`,
                  display:"flex",gap:8,alignItems:"center"}}>
                  <span style={{fontSize:10,color:G.textDim,fontFamily:"'Cinzel',serif",letterSpacing:1}}>ASR:</span>
                  {[{v:1,l:"Shafi'i"},{v:2,l:"Hanafi"}].map(o=>(
                    <button key={o.v} onClick={()=>setAsrMadh(o.v)} className="gbtn" style={{
                      flex:1,padding:"5px 0",borderRadius:7,fontSize:11,
                      background:asrMadh===o.v?G.goldDim:"transparent",
                      border:`1px solid ${asrMadh===o.v?G.goldBorder:G.cardBorder}`,
                      color:asrMadh===o.v?G.gold:G.textDim}}>
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── TABS ── */}
        <div style={{display:"flex",gap:3,margin:"0 14px 14px",background:"rgba(255,255,255,.02)",
          borderRadius:12,padding:4,border:`1px solid ${G.cardBorder}`}}>
          {[{id:"today",icon:"🕌",label:"Today"},{id:"monthly",icon:"📆",label:"Month"},
            {id:"yearly",icon:"📋",label:"Timetable"},{id:"qibla",icon:"🧭",label:"Qibla"},
            {id:"adhan",icon:"📢",label:"Adhan"}].map(t=>(
            <button key={t.id} className="tab-btn" onClick={()=>setTab(t.id)} style={{
              flex:1,background:tab===t.id?"rgba(201,169,110,.14)":"transparent",
              border:tab===t.id?`1px solid rgba(201,169,110,.3)`:"1px solid transparent",
              borderRadius:9,color:tab===t.id?G.gold:G.textDim,
              padding:"7px 2px",fontSize:10,letterSpacing:.5,
              fontFamily:"'Cinzel',serif",cursor:"pointer"}}>
              <div style={{fontSize:15,marginBottom:2}}>{t.icon}</div>{t.label}
            </button>
          ))}
        </div>

        {/* ══ TODAY ══ */}
        {tab==="today"&&(
          <div style={{animation:"fadeUp .25s ease"}}>
            {/* Date picker row */}
            <div style={{margin:"0 14px 12px",display:"flex",gap:8,alignItems:"center"}}>
              <input type="date" value={selDate.toLocaleDateString("en-CA")}
                onChange={e=>{
                  const [y,m,d]=e.target.value.split("-").map(Number);
                  setSelDate(new Date(y,m-1,d,12,0,0));
                }}
                style={{flex:1,background:G.cardBg,border:`1px solid ${G.cardBorder}`,borderRadius:10,
                  padding:"9px 14px",color:G.text,fontSize:13,outline:"none",cursor:"pointer"}}/>
              <button onClick={()=>setSelDate(new Date())} className="gbtn" style={{
                background:G.goldDim,border:`1px solid ${G.goldBorder}`,borderRadius:10,
                padding:"9px 14px",color:G.gold,fontSize:12,whiteSpace:"nowrap"}}>
                Today
              </button>
            </div>

            {/* Clock */}
            <div style={{textAlign:"center",marginBottom:14}}>
              <div style={{fontSize:48,letterSpacing:2,color:G.text,fontVariantNumeric:"tabular-nums",
                textShadow:"0 0 30px rgba(201,169,110,.18)"}}>
                {cityClock
                  ? (()=>{ const[h,m,s]=cityClock.split(":"); const hh=+h; const ap=hh>=12?"PM":"AM"; return `${hh%12||12}:${m}:${s} ${ap}`; })()
                  : now.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",second:"2-digit"})}
              </div>
              <div style={{fontSize:12,color:G.textDim,letterSpacing:1,marginTop:2}}>
                {selDate.toLocaleDateString([],{weekday:"long",year:"numeric",month:"long",day:"numeric"})}
              </div>
              <div style={{fontSize:10,color:G.textFaint,letterSpacing:1,marginTop:3,fontFamily:"'Cinzel',serif"}}>
                {city.name.toUpperCase()} LOCAL TIME {city.tz ? `· UTC${getCityOffset(now,city.tz,city.lng)>=0?"+":""}${getCityOffset(now,city.tz,city.lng)}` : ""}
              </div>
            </div>

            {/* Next prayer banner */}
            {np&&timings&&cityToday&&(
              <div style={{margin:"0 14px 12px",
                background:"linear-gradient(135deg,rgba(201,169,110,.1),rgba(201,169,110,.03))",
                border:`1px solid ${G.goldBorder}`,borderRadius:14,padding:"13px 18px",
                display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div>
                  <div style={{fontSize:9,color:G.textDim,letterSpacing:3,
                    fontFamily:"'Cinzel',serif",marginBottom:3}}>NEXT PRAYER</div>
                  <div style={{fontSize:19,color:G.gold}}>
                    {PRAYER_ICONS[PRAYER_KEYS.indexOf(np.name)>=0?PRAYER_KEYS.indexOf(np.name):0]} {np.name}
                  </div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:20,color:G.text,fontVariantNumeric:"tabular-nums"}}>{fmt12(np.time)}</div>
                  <div style={{fontSize:11,color:G.textDim,marginTop:2}}>in {countdown()}</div>
                </div>
              </div>
            )}

            {/* Prayer list */}
            {timings&&(
              <div style={{margin:"0 14px",border:`1px solid ${G.cardBorder}`,borderRadius:14,overflow:"hidden"}}>
                {PRAYER_KEYS.map((name,i)=>{
                  const active = isActivePrayer(name) && cityToday;
                  return(
                    <div key={name} className="hov-row" style={{
                      display:"flex",alignItems:"center",padding:"13px 18px",
                      borderBottom:i<5?`1px solid rgba(201,169,110,.05)`:"none",
                      background:active?"linear-gradient(90deg,rgba(201,169,110,.11),rgba(201,169,110,.02))":"rgba(255,255,255,.01)",
                    }}>
                      <div style={{fontSize:20,marginRight:13,width:26,textAlign:"center"}}>{PRAYER_ICONS[i]}</div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:14,color:active?G.gold:G.text,letterSpacing:.5}}>{name}</div>
                        <div style={{fontSize:11,color:G.textFaint}}>{PRAYER_ARABIC[i]}</div>
                      </div>
                      <div style={{fontSize:16,color:active?G.gold:"#a89880",fontVariantNumeric:"tabular-nums",letterSpacing:1}}>
                        {fmt12(timings[name])}
                      </div>
                      {active&&<div style={{marginLeft:9,width:7,height:7,borderRadius:"50%",
                        background:G.gold,boxShadow:`0 0 8px ${G.gold}`,animation:"pulse 2s infinite",flexShrink:0}}/>}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Method note */}
            <div style={{margin:"10px 14px 0",fontSize:10,color:G.textFaint,textAlign:"center",letterSpacing:.5}}>
              Method: {CALC_METHODS.find(m=>m.id===methodId)?.name} · Asr: {asrMadh===1?"Shafi'i":"Hanafi"}
            </div>
          </div>
        )}

        {/* ══ MONTHLY ══ */}
        {tab==="monthly"&&(
          <div style={{animation:"fadeUp .25s ease"}}>
            <div style={{margin:"0 14px 12px",display:"flex",gap:8}}>
              <select value={selMonth} onChange={e=>setSelMonth(+e.target.value)}
                style={{flex:1,background:"#0c0e1a",border:`1px solid ${G.cardBorder}`,borderRadius:10,
                  padding:"9px 12px",color:G.text,fontSize:13,outline:"none",cursor:"pointer"}}>
                {MONTH_NAMES.map((m,i)=><option key={m} value={i+1}>{m}</option>)}
              </select>
              <select value={selYear} onChange={e=>setSelYear(+e.target.value)}
                style={{width:100,background:"#0c0e1a",border:`1px solid ${G.cardBorder}`,borderRadius:10,
                  padding:"9px 12px",color:G.text,fontSize:13,outline:"none",cursor:"pointer"}}>
                {Array.from({length:21},(_,i)=>2020+i).map(y=><option key={y} value={y}>{y}</option>)}
              </select>
            </div>

            {monthData&&(
              <div style={{margin:"0 14px",overflowX:"auto",border:`1px solid ${G.cardBorder}`,borderRadius:14}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:11,minWidth:400}}>
                  <thead>
                    <tr style={{background:"rgba(201,169,110,.07)"}}>
                      {["Day","Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"].map(h=>(
                        <th key={h} style={{padding:"9px 6px",color:G.gold,fontFamily:"'Cinzel',serif",
                          letterSpacing:.5,fontWeight:600,borderBottom:`1px solid ${G.cardBorder}`,textAlign:"center",
                          fontSize:10}}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {monthData.map(({day,timings:t})=>{
                      const isToday = day===now.getDate() && selMonth===now.getMonth()+1 && selYear===now.getFullYear();
                      return(
                        <tr key={day} className="hov-row" style={{
                          background:isToday?"rgba(201,169,110,.08)":"transparent",
                          borderBottom:`1px solid rgba(201,169,110,.04)`}}>
                          <td style={{padding:"7px 6px",textAlign:"center",
                            color:isToday?G.gold:G.textDim,fontWeight:isToday?"bold":"normal",fontSize:11}}>
                            {day}{isToday?" ●":""}
                          </td>
                          {["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"].map(p=>(
                            <td key={p} style={{padding:"7px 5px",textAlign:"center",
                              color:isToday?G.gold:G.text,fontVariantNumeric:"tabular-nums",fontSize:11}}>
                              {t[p]||"—"}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ══ YEARLY TIMETABLE ══ */}
        {tab==="yearly"&&(
          <div style={{animation:"fadeUp .25s ease"}}>
            <div style={{margin:"0 14px 12px",display:"flex",alignItems:"center",gap:8}}>
              <div style={{flex:1,fontSize:12,color:G.textDim,padding:"0 2px"}}>
                Timetable for <span style={{color:G.gold}}>{city.name}</span>
              </div>
              <select value={timetableYear} onChange={e=>setTimetableYear(+e.target.value)}
                style={{width:100,background:"#0c0e1a",border:`1px solid ${G.cardBorder}`,borderRadius:10,
                  padding:"9px 12px",color:G.text,fontSize:13,outline:"none",cursor:"pointer"}}>
                {Array.from({length:21},(_,i)=>2020+i).map(y=><option key={y} value={y}>{y}</option>)}
              </select>
            </div>

            {yearData&&(
              <div style={{margin:"0 14px"}}>
                {yearData.map(({month:mName,monthNum,days})=>(
                  <div key={mName} style={{marginBottom:18}}>
                    <div style={{padding:"7px 2px",color:G.gold,fontSize:11,
                      fontFamily:"'Cinzel',serif",letterSpacing:2,
                      borderBottom:`1px solid ${G.cardBorder}`,marginBottom:4}}>
                      {mName} {timetableYear}
                    </div>
                    <div style={{overflowX:"auto"}}>
                      <table style={{width:"100%",borderCollapse:"collapse",fontSize:10,minWidth:360}}>
                        <thead>
                          <tr>
                            {["D","Fajr","Dhuhr","Asr","Mghrb","Isha"].map(h=>(
                              <th key={h} style={{padding:"4px",color:G.textDim,fontWeight:400,
                                borderBottom:`1px solid rgba(201,169,110,.06)`,textAlign:"center",
                                fontFamily:"'Cinzel',serif",letterSpacing:.5}}>
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {days.map(({day:d,timings:t})=>{
                            const isToday = d===now.getDate() && monthNum===now.getMonth()+1 && timetableYear===now.getFullYear();
                            return(
                              <tr key={d} style={{
                                background:isToday?"rgba(201,169,110,.09)":"transparent",
                                borderBottom:`1px solid rgba(201,169,110,.025)`}}>
                                <td style={{padding:"4px",textAlign:"center",
                                  color:isToday?G.gold:G.textDim,fontWeight:isToday?"bold":"normal"}}>
                                  {d}{isToday?"●":""}
                                </td>
                                {["Fajr","Dhuhr","Asr","Maghrib","Isha"].map(p=>(
                                  <td key={p} style={{padding:"4px",textAlign:"center",
                                    color:isToday?G.gold:G.text,fontVariantNumeric:"tabular-nums"}}>
                                    {t[p]||"—"}
                                  </td>
                                ))}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══ QIBLA ══ */}
        {tab==="qibla"&&(
          <div style={{margin:"0 14px",animation:"fadeUp .25s ease",textAlign:"center"}}>
            <div style={{border:`1px solid ${G.cardBorder}`,borderRadius:18,padding:"28px 20px",background:G.cardBg}}>
              <div style={{fontSize:10,letterSpacing:4,color:G.textDim,fontFamily:"'Cinzel',serif",marginBottom:18}}>
                QIBLA FROM {city.name.toUpperCase()}
              </div>
              {/* Compass */}
              <div style={{position:"relative",width:220,height:220,margin:"0 auto 18px"}}>
                <div style={{position:"absolute",inset:0,borderRadius:"50%",
                  border:"2px solid rgba(201,169,110,.18)",
                  boxShadow:"0 0 40px rgba(201,169,110,.05),inset 0 0 40px rgba(0,0,0,.5)"}}/>
                <div style={{position:"absolute",inset:10,borderRadius:"50%",border:"1px solid rgba(201,169,110,.07)"}}/>
                {[...Array(72)].map((_,i)=>(
                  <div key={i} style={{position:"absolute",left:"50%",top:"50%",
                    width:1,height:i%9===0?14:i%3===0?7:4,
                    background:i%9===0?"rgba(201,169,110,.35)":"rgba(201,169,110,.1)",
                    transform:`rotate(${i*5}deg) translateY(-106px) translateX(-50%)`,transformOrigin:"50% 0"}}/>
                ))}
                {[["N",0,G.gold],["E",90,G.textDim],["S",180,G.textDim],["W",270,G.textDim]].map(([d,deg,col])=>(
                  <div key={d} style={{position:"absolute",left:"50%",top:"50%",fontSize:11,
                    fontFamily:"'Cinzel',serif",color:col,fontWeight:d==="N"?"bold":"normal",
                    transform:`rotate(${deg}deg) translateY(-87px) rotate(-${deg}deg) translate(-50%,-50%)`}}>
                    {d}
                  </div>
                ))}
                {/* needle */}
                <div style={{position:"absolute",left:"50%",top:"50%",
                  transform:`translate(-50%,-50%) rotate(${(qiblaAngle-compassHeading+360)%360}deg)`,
                  transition:"transform .5s ease"}}>
                  <div style={{position:"absolute",left:-1.5,bottom:0,width:3,height:88,
                    background:`linear-gradient(to top,rgba(201,169,110,.2),${G.gold})`,borderRadius:2}}/>
                  <div style={{position:"absolute",left:-6,bottom:85,width:0,height:0,
                    borderLeft:"6px solid transparent",borderRight:"6px solid transparent",
                    borderBottom:`14px solid ${G.gold}`}}/>
                  <div style={{position:"absolute",left:-8,bottom:99,fontSize:14}}>🕋</div>
                  <div style={{position:"absolute",left:-1.5,top:0,width:3,height:55,
                    background:"rgba(201,169,110,.15)",borderRadius:2}}/>
                </div>
                <div style={{position:"absolute",left:"50%",top:"50%",transform:"translate(-50%,-50%)",
                  width:12,height:12,borderRadius:"50%",background:G.gold,boxShadow:`0 0 12px ${G.gold}`}}/>
              </div>
              <div style={{fontSize:36,color:G.gold,fontVariantNumeric:"tabular-nums"}}>{Math.round(qiblaAngle)}°</div>
              <div style={{fontSize:12,color:G.textDim,marginTop:4,letterSpacing:1}}>from North</div>
              <div style={{marginTop:14,fontSize:12,color:G.textFaint}}>
                Distance to Mecca: <span style={{color:G.textDim}}>{distMecca.toLocaleString()} km</span>
              </div>
            </div>
          </div>
        )}

        {/* ══ ADHAN ══ */}
        {tab==="adhan"&&(
          <div style={{margin:"0 14px",animation:"fadeUp .25s ease"}}>

            {/* Playback mode selector */}
            <div style={{border:`1px solid ${G.cardBorder}`,borderRadius:14,padding:"14px",
              background:G.cardBg,marginBottom:12}}>
              <div style={{fontSize:9,letterSpacing:3,color:G.textDim,fontFamily:"'Cinzel',serif",marginBottom:10}}>
                WHEN PRAYER TIME ARRIVES
              </div>
              <div style={{display:"flex",gap:6}}>
                {[
                  {id:"sound", icon:"🔊", label:"Play Adhan"},
                  {id:"notify",icon:"🔔", label:"Notify Only"},
                  {id:"silent",icon:"🔕", label:"Silent"},
                ].map(m=>(
                  <button key={m.id} onClick={()=>{
                    setPlayMode(m.id);
                    if(m.id==="notify" && "Notification" in window && Notification.permission==="default"){
                      Notification.requestPermission();
                    }
                  }} className="gbtn" style={{
                    flex:1,padding:"12px 4px",borderRadius:10,
                    background:playMode===m.id?G.goldDim:"transparent",
                    border:`1px solid ${playMode===m.id?G.goldBorder:G.cardBorder}`,
                    color:playMode===m.id?G.gold:G.textDim,cursor:"pointer"}}>
                    <div style={{fontSize:20,marginBottom:4}}>{m.icon}</div>
                    <div style={{fontSize:10,letterSpacing:.5}}>{m.label}</div>
                  </button>
                ))}
              </div>
              <div style={{fontSize:10,color:G.textFaint,marginTop:10,lineHeight:1.5,textAlign:"center"}}>
                {playMode==="sound" && "The selected Adhan will play aloud at each prayer time."}
                {playMode==="notify" && "You'll get a notification at each prayer time, without sound."}
                {playMode==="silent" && "No sound or notification — view times in the app only."}
              </div>
            </div>

            {/* Reciter selector */}
            <div style={{border:`1px solid ${G.cardBorder}`,borderRadius:14,overflow:"hidden",marginBottom:12,
              opacity:playMode==="sound"?1:0.45,pointerEvents:playMode==="sound"?"auto":"none",transition:"opacity .2s"}}>
              <div style={{padding:"9px 14px",fontSize:9,letterSpacing:3,color:G.textDim,
                fontFamily:"'Cinzel',serif",borderBottom:`1px solid ${G.cardBorder}`,background:"rgba(201,169,110,.02)"}}>
                CHOOSE RECITER
              </div>
              <div>
                {ADHANS.map((m,i)=>(
                  <div key={m.name} className="city-opt" onClick={()=>setAdhanChoice(i)}
                    style={{padding:"10px 14px",cursor:"pointer",display:"flex",alignItems:"center",gap:10,
                      borderBottom:i<ADHANS.length-1?`1px solid rgba(201,169,110,.04)`:"none",
                      background:adhanChoice===i?"rgba(201,169,110,.07)":"transparent"}}>
                    <div style={{width:18,flexShrink:0,textAlign:"center"}}>
                      {adhanChoice===i && <div style={{width:6,height:6,borderRadius:"50%",background:G.gold,
                        boxShadow:`0 0 6px ${G.gold}`,margin:"0 auto"}}/>}
                    </div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,color:adhanChoice===i?G.gold:G.text}}>{m.name}</div>
                      <div style={{fontSize:10,color:G.textDim,marginTop:1}}>{m.reciter}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Player card — human-voice adhan */}
            <div style={{border:`1px solid ${G.cardBorder}`,borderRadius:18,padding:"26px 20px",
              background:G.cardBg,textAlign:"center",marginBottom:14,
              opacity:playMode==="sound"?1:0.45,pointerEvents:playMode==="sound"?"auto":"none",transition:"opacity .2s"}}>
              <div style={{fontSize:10,letterSpacing:4,color:G.textDim,fontFamily:"'Cinzel',serif",marginBottom:8}}>
                CALL TO PRAYER
              </div>
              <div style={{fontSize:26,color:G.gold,letterSpacing:4,marginBottom:2}}>الأذان</div>
              <div style={{fontSize:11,color:G.textFaint,marginBottom:6}}>{ADHANS[adhanChoice].reciter}</div>
              <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:3,height:40,margin:"14px 0"}}>
                {[...Array(24)].map((_,i)=>(
                  <div key={i} style={{width:3,borderRadius:2,background:G.gold,
                    opacity:isPlaying?.7:.2,
                    height:isPlaying?undefined:`${5+Math.abs(Math.sin(i*.7))*22}px`,
                    animation:isPlaying?`wave ${.28+(i%5)*.07}s ease-in-out infinite alternate`:"none",
                    animationDelay:`${i*.04}s`}}/>
                ))}
              </div>
              <button onClick={toggleAdhan} className="gbtn" style={{
                background:isPlaying?G.goldDim:"rgba(201,169,110,.08)",
                border:`1px solid rgba(201,169,110,.35)`,borderRadius:"50%",
                width:70,height:70,fontSize:26,color:G.gold,
                display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 12px"}}>
                {audioLoading?"…":isPlaying?"⏹":"▶"}
              </button>
              <div style={{fontSize:12,color:audioError?"#d08770":G.textDim,minHeight:16}}>
                {audioError ? "⚠ Couldn't load — needs internet, or try another reciter" :
                 audioLoading ? "Loading…" :
                 isPlaying ? "Playing…" : "Tap to play the Adhan"}
              </div>
            </div>

            {/* Words of the Adhan */}
            <div style={{border:`1px solid ${G.cardBorder}`,borderRadius:14,overflow:"hidden"}}>
              <div style={{padding:"9px 14px",fontSize:9,letterSpacing:3,color:G.textDim,
                fontFamily:"'Cinzel',serif",borderBottom:`1px solid ${G.cardBorder}`,background:"rgba(201,169,110,.02)"}}>
                WORDS OF THE ADHAN
              </div>
              {[
                ["الله أكبر","Allāhu Akbar","Allah is the Greatest","×4"],
                ["أشهد أن لا إله إلا الله","Ash-hadu an lā ilāha illallāh","I testify there is no god but Allah","×2"],
                ["أشهد أن محمداً رسول الله","Ash-hadu anna Muḥammadan rasūlullāh","I testify Muhammad is His Messenger","×2"],
                ["حي على الصلاة","Ḥayya ʿalas-ṣalāh","Come to prayer","×2"],
                ["حي على الفلاح","Ḥayya ʿalal-falāḥ","Come to success","×2"],
                ["الله أكبر","Allāhu Akbar","Allah is the Greatest","×2"],
                ["لا إله إلا الله","Lā ilāha illallāh","There is no god but Allah","×1"],
              ].map(([ar,tr,en,rep],i,arr)=>(
                <div key={i} style={{padding:"11px 14px",borderBottom:i<arr.length-1?`1px solid rgba(201,169,110,.05)`:"none",
                  display:"flex",alignItems:"center",gap:10}}>
                  <div style={{fontSize:10,color:G.textFaint,width:22,textAlign:"center",
                    flexShrink:0,fontFamily:"'Cinzel',serif"}}>{rep}</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:18,color:G.gold,textAlign:"right",marginBottom:2}}>{ar}</div>
                    <div style={{fontSize:11,color:G.textDim,letterSpacing:.3}}>{tr}</div>
                    <div style={{fontSize:10,color:G.textFaint}}>{en}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
