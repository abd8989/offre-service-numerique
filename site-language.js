'use strict';
const SITE_EN=document.documentElement.lang==='en';
const siteText=(fr,en)=>SITE_EN?en:fr;
const siteLocale=SITE_EN?'en-GB':'fr-FR';
