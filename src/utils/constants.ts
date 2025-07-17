import { alpha, useTheme } from "@mui/material";
import type { LogsTimeFrameType } from "../pages/logs/logsInterface";
import { formatInTimeZone } from "date-fns-tz";

import abkhazia from "../assets/img/countries/abkhazia.png";
import afghanistan from "../assets/img/countries/afghanistan.png";
import albania from "../assets/img/countries/albania.png";
import algeria from "../assets/img/countries/algeria.png";
import andorra from "../assets/img/countries/andorra.png";
import antigua_and_barbuda from "../assets/img/countries/antigua and barbuda.png";
import argentina from "../assets/img/countries/argentina.png";
import armenia from "../assets/img/countries/armenia.png";
import aruba from "../assets/img/countries/aruba.png";
import australia from "../assets/img/countries/australia.png";
import austria from "../assets/img/countries/austria.png";
import azerbaijan from "../assets/img/countries/azerbaijan.png";
import bahamas from "../assets/img/countries/bahamas.png";
import bahrain from "../assets/img/countries/bahrain.png";
import bangladesh from "../assets/img/countries/bangladesh.png";
import barbados from "../assets/img/countries/barbados.png";
import belarus from "../assets/img/countries/belarus.png";
import belgium from "../assets/img/countries/belgium.png";
import belize from "../assets/img/countries/belize.png";
import benin from "../assets/img/countries/benin.png";
import bhutan from "../assets/img/countries/bhutan.png";
import bolivia from "../assets/img/countries/bolivia.png";
import bosnia_and_herzegovina from "../assets/img/countries/bosnia and herzegovina.png";
import botswana from "../assets/img/countries/botswana.png";
import brazil from "../assets/img/countries/brazil.png";
import brunei from "../assets/img/countries/brunei.png";
import bulgaria from "../assets/img/countries/bulgaria.png";
import burkina_faso from "../assets/img/countries/burkina faso.png";
import burundi from "../assets/img/countries/burundi.png";
import cambodia from "../assets/img/countries/cambodia.png";
import cameroon from "../assets/img/countries/cameroon.png";
import canada from "../assets/img/countries/canada.png";
import capeverde from "../assets/img/countries/capeverde.png";
import central_african_republic from "../assets/img/countries/central african republic.png";
import chad from "../assets/img/countries/chad.png";
import chile from "../assets/img/countries/chile.png";
import china from "../assets/img/countries/china.png";
import colombia from "../assets/img/countries/colombia.png";
import comoros from "../assets/img/countries/comoros.png";
import congo from "../assets/img/countries/congo.png";
import cook_islands from "../assets/img/countries/cook islands.png";
import costa_rica from "../assets/img/countries/costa rica.png";
import croatia from "../assets/img/countries/croatia.png";
import cuba from "../assets/img/countries/cuba.png";
import curacao from "../assets/img/countries/curacao.png";
import cyprus from "../assets/img/countries/cyprus.png";
import czech_republic from "../assets/img/countries/czech republic.png";
import democratic_republic_of_congo from "../assets/img/countries/democratic republic of congo.png";
import denmark from "../assets/img/countries/denmark.png";
import djibouti from "../assets/img/countries/djibouti.png";
import dominica from "../assets/img/countries/dominica.png";
import dominican_republic from "../assets/img/countries/dominican republic.png";
import easttimor from "../assets/img/countries/easttimor.png";
import ecuador from "../assets/img/countries/ecuador.png";
import egypt from "../assets/img/countries/egypt.png";
import el_salvador from "../assets/img/countries/el salvador.png";
import england from "../assets/img/countries/england.png";
import equatorial_guinea from "../assets/img/countries/equatorial guinea.png";
import eritrea from "../assets/img/countries/eritrea.png";
import estonia from "../assets/img/countries/estonia.png";
import eswatini from "../assets/img/countries/eswatini.png";
import ethiopia from "../assets/img/countries/ethiopia.png";
import fiji from "../assets/img/countries/fiji.png";
import finland from "../assets/img/countries/finland.png";
import france from "../assets/img/countries/france.png";
import gabon from "../assets/img/countries/gabon.png";
import gambia from "../assets/img/countries/gambia.png";
import georgia from "../assets/img/countries/georgia.png";
import germany from "../assets/img/countries/germany.png";
import ghana from "../assets/img/countries/ghana.png";
import greece from "../assets/img/countries/greece.png";
import grenada from "../assets/img/countries/grenada.png";
import guatemala from "../assets/img/countries/guatemala.png";
import guinea_bissau from "../assets/img/countries/guinea-bissau.png";
import guinea from "../assets/img/countries/guinea.png";
import guyana from "../assets/img/countries/guyana.png";
import haiti from "../assets/img/countries/haiti.png";
import honduras from "../assets/img/countries/honduras.png";
import hungary from "../assets/img/countries/hungary.png";
import iceland from "../assets/img/countries/iceland.png";
import india from "../assets/img/countries/india.png";
import indonesia from "../assets/img/countries/indonesia.png";
import iran from "../assets/img/countries/iran.png";
import iraq from "../assets/img/countries/iraq.png";
import ireland from "../assets/img/countries/ireland.png";
import israel from "../assets/img/countries/israel.png";
import italy from "../assets/img/countries/italy.png";
import ivory_coast from "../assets/img/countries/ivory coast.png";
import jamaica from "../assets/img/countries/jamaica.png";
import japan from "../assets/img/countries/japan.png";
import jordan from "../assets/img/countries/jordan.png";
import kazakhstan from "../assets/img/countries/kazakhstan.png";
import kenya from "../assets/img/countries/kenya.png";
import kiribati from "../assets/img/countries/kiribati.png";
import kosovo from "../assets/img/countries/kosovo.png";
import kwait from "../assets/img/countries/kwait.png";
import kyrgyzstan from "../assets/img/countries/kyrgyzstan.png";
import laos from "../assets/img/countries/laos.png";
import latvia from "../assets/img/countries/latvia.png";
import lebanon from "../assets/img/countries/lebanon.png";
import lesotho from "../assets/img/countries/lesotho.png";
import liberia from "../assets/img/countries/liberia.png";
import libya from "../assets/img/countries/libya.png";
import liechtenstein from "../assets/img/countries/liechtenstein.png";
import lithuania from "../assets/img/countries/lithuania.png";
import luxembourg from "../assets/img/countries/luxembourg.png";
import madagascar from "../assets/img/countries/madagascar.png";
import malasya from "../assets/img/countries/malasya.png";
import malawi from "../assets/img/countries/malawi.png";
import maldives from "../assets/img/countries/maldives.png";
import mali from "../assets/img/countries/mali.png";
import marshall_island from "../assets/img/countries/marshall island.png";
import mauritania from "../assets/img/countries/mauritania.png";
import mauritius from "../assets/img/countries/mauritius.png";
import mexico from "../assets/img/countries/mexico.png";
import micronesia from "../assets/img/countries/micronesia.png";
import moldova from "../assets/img/countries/moldova.png";
import monaco from "../assets/img/countries/monaco.png";
import mongolia from "../assets/img/countries/mongolia.png";
import montenegro from "../assets/img/countries/montenegro.png";
import morocco from "../assets/img/countries/morocco.png";
import mozambique from "../assets/img/countries/mozambique.png";
import myanmar from "../assets/img/countries/myanmar.png";
import namibia from "../assets/img/countries/namibia.png";
import nato from "../assets/img/countries/nato.png";
import nauru from "../assets/img/countries/nauru.png";
import nepal from "../assets/img/countries/nepal.png";
import netherlands from "../assets/img/countries/netherlands.png";
import new_zealand from "../assets/img/countries/new zealand.png";
import nicaragua from "../assets/img/countries/nicaragua.png";
import niger from "../assets/img/countries/niger.png";
import nigeria from "../assets/img/countries/nigeria.png";
import niue from "../assets/img/countries/niue.png";
import north_korea from "../assets/img/countries/north korea.png";
import north_macedonia from "../assets/img/countries/north macedonia.png";
import norway from "../assets/img/countries/norway.png";
import oman from "../assets/img/countries/oman.png";
import pakistan from "../assets/img/countries/pakistan.png";
import palau from "../assets/img/countries/palau.png";
import palestine from "../assets/img/countries/palestine.png";
import panama from "../assets/img/countries/panama.png";
import papua_new_guinea from "../assets/img/countries/papua new guinea.png";
import paraguay from "../assets/img/countries/paraguay.png";
import peru from "../assets/img/countries/peru.png";
import philippines from "../assets/img/countries/philippines.png";
import poland from "../assets/img/countries/poland.png";
import portugal from "../assets/img/countries/portugal.png";
import qatar from "../assets/img/countries/qatar.png";
import republic_of_the_congo from "../assets/img/countries/republic of the congo.png";
import romania from "../assets/img/countries/romania.png";
import russia from "../assets/img/countries/russia.png";
import rwanda from "../assets/img/countries/rwanda.png";
import saint_kitts_and_nevis from "../assets/img/countries/saint kitts and nevis.png";
import saint_lucia from "../assets/img/countries/saint. lucia.png";
import saint_vincent_and_the_grenadines from "../assets/img/countries/saint vincent and the grenadines.png";
import samoa from "../assets/img/countries/samoa.png";
import san_marino from "../assets/img/countries/san marino.png";
import sao_tome_and_principe from "../assets/img/countries/sao tome and principe.png";
import saudi_arabia from "../assets/img/countries/saudi arabia.png";
import scotland from "../assets/img/countries/scotland.png";
import senegal from "../assets/img/countries/senegal.png";
import serbia from "../assets/img/countries/serbia.png";
import seychelles from "../assets/img/countries/seychelles.png";
import sierra_leone from "../assets/img/countries/sierra leone.png";
import singapore from "../assets/img/countries/singapore.png";
import sint_maarten from "../assets/img/countries/sint maarten.png";
import slovakia from "../assets/img/countries/slovakia.png";
import slovenia from "../assets/img/countries/slovenia.png";
import solomon_islands from "../assets/img/countries/solomon islands.png";
import somalia from "../assets/img/countries/somalia.png";
import south_africa from "../assets/img/countries/south africa.png";
import south_korea from "../assets/img/countries/south korea.png";
import south_sudan from "../assets/img/countries/south sudan.png";
import spain from "../assets/img/countries/spain.png";
import sri_lanka from "../assets/img/countries/sri lanka.png";
import sudan from "../assets/img/countries/sudan.png";
import suriname from "../assets/img/countries/suriname.png";
import swaziland from "../assets/img/countries/swaziland.png";
import sweden from "../assets/img/countries/sweden.png";
import switzerland from "../assets/img/countries/switzerland.png";
import syria from "../assets/img/countries/syria.png";
import taiwan from "../assets/img/countries/taiwan.png";
import tajikistan from "../assets/img/countries/tajikistan.png";
import tanzania from "../assets/img/countries/tanzania.png";
import thailand from "../assets/img/countries/thailand.png";
import togo from "../assets/img/countries/togo.png";
import tonga from "../assets/img/countries/tonga.png";
import trinidad_and_tobago from "../assets/img/countries/trinidad and tobago.png";
import tunisia from "../assets/img/countries/tunisia.png";
import turkey from "../assets/img/countries/turkey.png";
import turkmenistan from "../assets/img/countries/turkmenistan.png";
import tuvalu from "../assets/img/countries/tuvalu.png";
import uganda from "../assets/img/countries/uganda.png";
import ukraine from "../assets/img/countries/ukraine.png";
import united_arab_emirates from "../assets/img/countries/united arab emirates.png";
import united_kingdom from "../assets/img/countries/united kingdom.png";
import united_states from "../assets/img/countries/united states.png";
import uruguay from "../assets/img/countries/uruguay.png";
import uzbekistan from "../assets/img/countries/uzbekistan.png";
import vanuatu from "../assets/img/countries/vanuatu.png";
import vatican_city from "../assets/img/countries/vatican city.png";
import venezuela from "../assets/img/countries/venezuela.png";
import vietnam from "../assets/img/countries/vietnam.png";
import wales from "../assets/img/countries/wales.png";
import yemen from "../assets/img/countries/yemen.png";
import zambia from "../assets/img/countries/zambia.png";
import zimbabwe from "../assets/img/countries/zimbabwe.png";

export const VIEWBY_GROUP = {
  GRID_VIEW: "GRID_VIEW",
  TABLE_CHART_VIEW: "TABLE_CHART_VIEW",
  TABLE_VIEW: "TABLE_VIEW",
};
export const DEVICEVIEWBY_GROUP = {
  TABLE_VIEW: "TABLE_VIEW",
  GRID_VIEW: "GRID_VIEW",
  TABLE_CHART_VIEW: "MAP_VIEW",
};

export const LOGSVIEWBY_GROUP = {
  GRID_VIEW: "GRID_VIEW",
  TABLE_VIEW: "TABLE_VIEW",
  DEBUG_VIEW: "DEGUB_VIEW",
};

export const logsTimeFrameArray: LogsTimeFrameType[] = [
  "Last 5 Minutes",
  "Last 1 Hour",
  "Last 3 Hours",
  "Last 6 Hours",
  "Last 12 Hours",
  "Last 24 Hours",
  "Last 7 days"
];

export const newLogsTimeFrameArray: LogsTimeFrameType[] = [
  "Last 5 Minutes",
  "Last 1 Hour",
  "Last 3 Hours",
  "Last 6 Hours",
  "Last 12 Hours",
  "Last 24 Hours",
  "Last 7 days",
  "Last 14 days",
  "Custom"
];

export const TIMEFRAME_ARRAY = [
  "last 4 hours",
  "today",
  "yesterday",
  "last 7 days",
  "this week",
  "last week",
  "last 28 days",
  "this month",
  "last month",
  "last 60 days",
  "last 90 days",
  "last 6 months",
  "last 12 months",
  "this year",
  "last year",
  "custom timeframe",
];
export const sideNavWidth = "100px";
export const Appuse = ["In Use", "Not In Use", "All"];
export const Appuse2 = ["IN-SYNC", "OUT-SYNC", "All"];
export const Appuse3 = ["IPV4 Version", "IPV6 Version", "ALL"];

export const aclcardview = [
  { title: "Access Lists (01)", text: "Triggered", totalitem: 154, id: "111" },
  { title: "Access Lists (02)", text: "Triggered", totalitem: 154, id: "112" },
  { title: "Access Lists (03)", text: "Triggered", totalitem: 154, id: "113" },
];

export const drawerWidth = 320;
export const inputWidth: string = "60%";
export enum HttpMethod {
  GET = "get",
  PUT = "put",
  POST = "post",
  PATCH = "patch",
  DELETE = "delete",
}
export const APP_USE = [
  // "In Use",
  // "Not In Use",
  "All",
  "In Sync",
  "Not In Sync",
];

// export const ACLIPREGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)/([0-9]|1[0-9]|2[0-9]|3[0-2]|(((128|192|224|240|248|252|254).0.0.0)|(255.(0|128|192|224|240|248|252|254).0.0)|(255.255.(0|128|192|224|240|248|252|254).0)|(255.255.255.(0|128|192|224|240|248|252|254))))$/;

export const COUNTRIES_LOGO_MAPPING_SHORTNAME = [
  { value: abkhazia, viewValue: "AB" },
  { value: afghanistan, viewValue: "AF" },
  { value: albania, viewValue: "AL" },
  { value: algeria, viewValue: "DZ" },
  { value: andorra, viewValue: "AD" },
  { value: antigua_and_barbuda, viewValue: "AG" },
  { value: argentina, viewValue: "AR" },
  { value: armenia, viewValue: "AM" },
  { value: aruba, viewValue: "AW" },
  { value: australia, viewValue: "AU" },
  { value: austria, viewValue: "AT" },
  { value: azerbaijan, viewValue: "AZ" },
  { value: bahamas, viewValue: "BS" },
  { value: bahrain, viewValue: "BH" },
  { value: bangladesh, viewValue: "BD" },
  { value: barbados, viewValue: "BB" },
  { value: belarus, viewValue: "BY" },
  { value: belgium, viewValue: "BE" },
  { value: belize, viewValue: "BZ" },
  { value: benin, viewValue: "BJ" },
  { value: bhutan, viewValue: "BT" },
  { value: bolivia, viewValue: "BO" },
  { value: bosnia_and_herzegovina, viewValue: "BA" },
  { value: botswana, viewValue: "BW" },
  { value: brazil, viewValue: "BR" },
  { value: brunei, viewValue: "BN" },
  { value: bulgaria, viewValue: "BG" },
  { value: burkina_faso, viewValue: "BF" },
  { value: burundi, viewValue: "BI" },
  { value: cambodia, viewValue: "KH" },
  { value: cameroon, viewValue: "CM" },
  { value: canada, viewValue: "CA" },
  { value: capeverde, viewValue: "CV" },
  {
    value: central_african_republic,
    viewValue: "CF",
  },
  { value: chad, viewValue: "TD" },
  { value: chile, viewValue: "CL" },
  { value: china, viewValue: "CN" },
  { value: colombia, viewValue: "CO" },
  { value: comoros, viewValue: "KM" },
  { value: congo, viewValue: "CG" },
  { value: cook_islands, viewValue: "CK" },
  { value: costa_rica, viewValue: "CR" },
  { value: croatia, viewValue: "HR" },
  { value: cuba, viewValue: "CU" },
  { value: curacao, viewValue: "CW" },
  { value: cyprus, viewValue: "CY" },
  { value: czech_republic, viewValue: "CZ" },
  {
    value: democratic_republic_of_congo,
    viewValue: "CD",
  },
  { value: denmark, viewValue: "DK" },
  { value: djibouti, viewValue: "DJ" },
  { value: dominica, viewValue: "DM" },
  { value: dominican_republic, viewValue: "DO" },
  { value: easttimor, viewValue: "TL" },
  { value: ecuador, viewValue: "EC" },
  { value: egypt, viewValue: "EG" },
  { value: el_salvador, viewValue: "SV" },
  { value: england, viewValue: "GB" },
  { value: equatorial_guinea, viewValue: "GQ" },
  { value: eritrea, viewValue: "ER" },
  { value: estonia, viewValue: "EE" },
  { value: eswatini, viewValue: "SZ" },
  { value: ethiopia, viewValue: "ET" },
  { value: fiji, viewValue: "FJ" },
  { value: finland, viewValue: "FI" },
  { value: france, viewValue: "FR" },
  { value: gabon, viewValue: "GA" },
  { value: gambia, viewValue: "GM" },
  { value: georgia, viewValue: "GE" },
  { value: germany, viewValue: "DE" },
  { value: ghana, viewValue: "GH" },
  { value: greece, viewValue: "GR" },
  { value: grenada, viewValue: "GD" },
  { value: guatemala, viewValue: "GT" },
  { value: guinea_bissau, viewValue: "GW" },
  { value: guinea, viewValue: "GN" },
  { value: guyana, viewValue: "GY" },
  { value: haiti, viewValue: "HT" },
  { value: honduras, viewValue: "HN" },
  { value: hungary, viewValue: "HU" },
  { value: iceland, viewValue: "IS" },
  { value: india, viewValue: "IN" },
  { value: indonesia, viewValue: "ID" },
  { value: iran, viewValue: "IR" },
  { value: iraq, viewValue: "IQ" },
  { value: ireland, viewValue: "IE" },
  { value: israel, viewValue: "IL" },
  { value: italy, viewValue: "IT" },
  { value: ivory_coast, viewValue: "CI" },
  { value: jamaica, viewValue: "JM" },
  { value: japan, viewValue: "JP" },
  { value: jordan, viewValue: "JO" },
  { value: kazakhstan, viewValue: "KZ" },
  { value: kenya, viewValue: "KE" },
  { value: kiribati, viewValue: "KI" },
  { value: kosovo, viewValue: "XK" },
  { value: kwait, viewValue: "KW" },
  { value: kyrgyzstan, viewValue: "KG" },
  { value: laos, viewValue: "LA" },
  { value: latvia, viewValue: "LV" },
  { value: lebanon, viewValue: "LB" },
  { value: lesotho, viewValue: "LS" },
  { value: liberia, viewValue: "LR" },
  { value: libya, viewValue: "LY" },
  { value: liechtenstein, viewValue: "LI" },
  { value: lithuania, viewValue: "LT" },
  { value: luxembourg, viewValue: "LU" },
  { value: madagascar, viewValue: "MG" },
  { value: malasya, viewValue: "MY" },
  { value: malawi, viewValue: "MW" },
  { value: maldives, viewValue: "MV" },
  { value: mali, viewValue: "ML" },
  { value: marshall_island, viewValue: "MH" },
  { value: mauritania, viewValue: "MR" },
  { value: mauritius, viewValue: "MU" },
  { value: mexico, viewValue: "MX" },
  { value: micronesia, viewValue: "FM" },
  { value: moldova, viewValue: "MD" },
  { value: monaco, viewValue: "MC" },
  { value: mongolia, viewValue: "MN" },
  { value: montenegro, viewValue: "ME" },
  { value: morocco, viewValue: "MA" },
  { value: mozambique, viewValue: "MZ" },
  { value: myanmar, viewValue: "MM" },
  { value: namibia, viewValue: "NA" },
  { value: nato, viewValue: "ZZ" },
  { value: nauru, viewValue: "NR" },
  { value: nepal, viewValue: "NP" },
  { value: netherlands, viewValue: "NL" },
  { value: new_zealand, viewValue: "NZ" },
  { value: nicaragua, viewValue: "NI" },
  { value: niger, viewValue: "NE" },
  { value: nigeria, viewValue: "NG" },
  { value: niue, viewValue: "NU" },
  { value: north_korea, viewValue: "KP" },
  {
    value: north_macedonia,
    viewValue: "MK",
  },
  { value: norway, viewValue: "NO" },
  { value: oman, viewValue: "OM" },
  { value: pakistan, viewValue: "PK" },
  { value: palau, viewValue: "PW" },
  { value: palestine, viewValue: "PS" },
  { value: panama, viewValue: "PA" },
  { value: papua_new_guinea, viewValue: "PG" },
  { value: paraguay, viewValue: "PY" },
  { value: peru, viewValue: "PE" },
  { value: philippines, viewValue: "PH" },
  { value: poland, viewValue: "PL" },
  { value: portugal, viewValue: "PT" },
  { value: qatar, viewValue: "QA" },
  { value: republic_of_the_congo, viewValue: "CG" },
  { value: romania, viewValue: "RO" },
  { value: russia, viewValue: "RU" },
  { value: rwanda, viewValue: "RW" },
  { value: saint_kitts_and_nevis, viewValue: "KN" },
  { value: saint_lucia, viewValue: "LC" },
  {
    value: saint_vincent_and_the_grenadines,
    viewValue: "VC",
  },
  { value: samoa, viewValue: "WS" },
  { value: san_marino, viewValue: "SM" },
  { value: sao_tome_and_principe, viewValue: "ST" },
  { value: saudi_arabia, viewValue: "SA" },
  { value: senegal, viewValue: "SN" },
  { value: scotland, viewValue: "GB-SCT" },
  { value: serbia, viewValue: "RS" },
  { value: seychelles, viewValue: "SC" },
  { value: sierra_leone, viewValue: "SL" },
  { value: singapore, viewValue: "SG" },
  { value: sint_maarten, viewValue: "SX" },
  { value: slovakia, viewValue: "SK" },
  { value: slovenia, viewValue: "SI" },
  { value: solomon_islands, viewValue: "SB" },
  { value: somalia, viewValue: "SO" },
  { value: south_africa, viewValue: "ZA" },
  { value: south_korea, viewValue: "KR" },
  { value: south_sudan, viewValue: "SS" },
  { value: spain, viewValue: "ES" },
  { value: sri_lanka, viewValue: "LK" },
  { value: sudan, viewValue: "SD" },
  { value: suriname, viewValue: "SR" },
  { value: swaziland, viewValue: "SZ" },
  { value: sweden, viewValue: "SE" },
  { value: switzerland, viewValue: "CH" },
  { value: syria, viewValue: "SY" },
  { value: taiwan, viewValue: "TW" },
  { value: tajikistan, viewValue: "TJ" },
  { value: tanzania, viewValue: "TZ" },
  { value: thailand, viewValue: "TH" },
  { value: togo, viewValue: "TG" },
  { value: tonga, viewValue: "TO" },
  { value: trinidad_and_tobago, viewValue: "TT" },
  { value: tunisia, viewValue: "TN" },
  { value: turkey, viewValue: "TR" },
  { value: turkmenistan, viewValue: "TM" },
  { value: tuvalu, viewValue: "TV" },
  { value: uganda, viewValue: "UG" },
  { value: ukraine, viewValue: "UA" },
  { value: united_arab_emirates, viewValue: "AE" },
  { value: united_kingdom, viewValue: "GB" },
  { value: united_states, viewValue: "US" },
  { value: uruguay, viewValue: "UY" },
  { value: uzbekistan, viewValue: "UZ" },
  { value: vanuatu, viewValue: "VU" },
  { value: vatican_city, viewValue: "VA" },
  { value: venezuela, viewValue: "VE" },
  { value: vietnam, viewValue: "VN" },
  { value: wales, viewValue: "GB-WLS" },
  { value: yemen, viewValue: "YE" },
  { value: zambia, viewValue: "ZM" },
  { value: zimbabwe, viewValue: "ZW" },
];

// export const countries= [
// { value: "abkhazia", viewValue: "Abkhazia" },
// { value: "afghanistan", viewValue: "Afghanistan" },
// { value: "albania", viewValue: "Albania" },
// { value: "algeria", viewValue: "Algeria" },
// { value: "andorra", viewValue: "Andorra" },
// { value: "antigua and barbuda", viewValue: "Antigua and Barbuda" },
// { value: "argentina", viewValue: "Argentina" },
// { value: "armenia", viewValue: "Armenia" },
// { value: "aruba", viewValue: "Aruba" },
// { value: "australia", viewValue: "Australia" },
// { value: "austria", viewValue: "Austria" },
// { value: "azerbaijan", viewValue: "Azerbaijan" },
// { value: "bahamas", viewValue: "Bahamas" },
// { value: "bahrain", viewValue: "Bahrain" },
// { value: "bangladesh", viewValue: "Bangladesh" },
// { value: "barbados", viewValue: "Barbados" },
// { value: "belarus", viewValue: "Belarus" },
// { value: "belgium", viewValue: "Belgium" },
// { value: "belize", viewValue: "Belize" },
// { value: "benin", viewValue: "Benin" },
// { value: "bhutan", viewValue: "Bhutan" },
// { value: "bolivia", viewValue: "Bolivia" },
// { value: "bosnia and herzegovina", viewValue: "Bosnia and Herzegovina" },
// { value: "botswana", viewValue: "Botswana" },
// { value: "brazil", viewValue: "Brazil" },
// { value: "brunei", viewValue: "Brunei" },
// { value: "bulgaria", viewValue: "Bulgaria" },
// { value: "burkina faso", viewValue: "Burkina Faso" },
// { value: "burundi", viewValue: "Burundi" },
// { value: "cambodia", viewValue: "Cambodia" },
// { value: "cameroon", viewValue: "Cameroon" },
// { value: "canada", viewValue: "Canada" },
// { value: "capeverde", viewValue: "Capeverde" },
// {
//   value: "central african republic",
//   viewValue: "Central African Republic",
// },
// { value: "chad", viewValue: "Chad" },
// { value: "chile", viewValue: "Chile" },
// { value: "china", viewValue: "China" },
// { value: "colombia", viewValue: "Colombia" },
// { value: "comoros", viewValue: "Comoros" },
// { value: "congo", viewValue: "Congo" },
// { value: "cook islands", viewValue: "Cook Islands" },
// { value: "costa rica", viewValue: "Costa Rica" },
// { value: "croatia", viewValue: "Croatia" },
// { value: "cuba", viewValue: "Cuba" },
// { value: "curacao", viewValue: "Curacao" },
// { value: "cyprus", viewValue: "Cyprus" },
// { value: "czech republic", viewValue: "Czech Republic" },
// {
//   value: "democratic republic of congo",
//   viewValue: "Democratic Republic of Congo",
// },
// { value: "denmark", viewValue: "Denmark" },
// { value: "djibouti", viewValue: "Djibouti" },
// { value: "dominica", viewValue: "Dominica" },
// { value: "dominican republic", viewValue: "Dominican Republic" },
// { value: "easttimor", viewValue: "Easttimor" },
// { value: "ecuador", viewValue: "Ecuador" },
// { value: "egypt", viewValue: "Egypt" },
// { value: "el salvador", viewValue: "El Salvador" },
// { value: "england", viewValue: "England" },
// { value: "equatorial guinea", viewValue: "Equatorial Guinea" },
// { value: "eritrea", viewValue: "Eritrea" },
// { value: "estonia", viewValue: "Estonia" },
// { value: "eswatini", viewValue: "Eswatini" },
// { value: "ethiopia", viewValue: "Ethiopia" },
// { value: "fiji", viewValue: "Fiji" },
// { value: "finland", viewValue: "Finland" },
// { value: "france", viewValue: "France" },
// { value: "gabon", viewValue: "Gabon" },
// { value: "gambia", viewValue: "Gambia" },
// { value: "georgia", viewValue: "Georgia" },
// { value: "germany", viewValue: "Germany" },
// { value: "ghana", viewValue: "Ghana" },
// { value: "greece", viewValue: "Greece" },
// { value: "grenada", viewValue: "Grenada" },
// { value: "guatemala", viewValue: "Guatemala" },
// { value: "guinea-bissau", viewValue: "Guinea-Bissau" },
// { value: "guinea", viewValue: "Guinea" },
// { value: "guyana", viewValue: "Guyana" },
// { value: "haiti", viewValue: "Haiti" },
// { value: "honduras", viewValue: "Honduras" },
// { value: "hungary", viewValue: "Hungary" },
// { value: "iceland", viewValue: "Iceland" },
// { value: "india", viewValue: "India" },
// { value: "indonesia", viewValue: "Indonesia" },
// { value: "iran", viewValue: "Iran" },
// { value: "iraq", viewValue: "iraq" },
// { value: "ireland", viewValue: "Ireland" },
// { value: "israel", viewValue: "Israel" },
// { value: "italy", viewValue: "Italy" },
// { value: "ivorycoast", viewValue: "Ivory Coast" },
// { value: "jamaica", viewValue: "Jamaica" },
// { value: "japan", viewValue: "Japan" },
// { value: "jordan", viewValue: "Jordan" },
// { value: "kazakhstan", viewValue: "Kazakhstan" },
// { value: "kenya", viewValue: "Kenya" },
// { value: "kiribati", viewValue: "Kiribati" },
// { value: "kosovo", viewValue: "Kosovo" },
// { value: "kwait", viewValue: "Kuwait" },
// { value: "kyrgyzstan", viewValue: "Kyrgyzstan" },
// { value: "laos", viewValue: "Laos" },
// { value: "latvia", viewValue: "Latvia" },
// { value: "lebanon", viewValue: "Lebanon" },
// { value: "lesotho", viewValue: "Lesotho" },
// { value: "liberia", viewValue: "Liberia" },
// { value: "libya", viewValue: "Libya" },
// { value: "liechtenstein", viewValue: "Liechtenstein" },
// { value: "lithuania", viewValue: "Lithuania" },
// { value: "luxembourg", viewValue: "Luxembourg" },
// { value: "madagascar", viewValue: "Madagascar" },
// { value: "malasya", viewValue: "Malasya" },
// { value: "malawi", viewValue: "Malawi" },
// { value: "maldives", viewValue: "Maldives" },
// { value: "mali", viewValue: "Mali" },
// { value: "marshall island", viewValue: "Marshallis Land" },
// { value: "mauritania", viewValue: "Mauritania" },
// { value: "mauritius", viewValue: "Mauritius" },
// { value: "mexico", viewValue: "Mexico" },
// { value: "micronesia", viewValue: "Micronesia" },
// { value: "moldova", viewValue: "Moldova" },
// { value: "monaco", viewValue: "Monaco" },
// { value: "mongolia", viewValue: "Mongolia" },
// { value: "montenegro", viewValue: "Montenegro" },
// { value: "morocco", viewValue: "Morocco" },
// { value: "mozambique", viewValue: "Mozambique" },
// { value: "myanmar", viewValue: "Myanmar" },
// { value: "namibia", viewValue: "Namibia" },
// { value: "nato", viewValue: "Nato" },
// { value: "nauru", viewValue: "Nauru" },
// { value: "nepal", viewValue: "Nepal" },
// { value: "netherlands", viewValue: "Netherlands" },
// { value: "new zealand", viewValue: "New Zealand" },
// { value: "nicaragua", viewValue: "Nicaragua" },
// { value: "niger", viewValue: "Niger" },
// { value: "nigeria", viewValue: "Nigeria" },
// { value: "niue", viewValue: "Niue" },
// { value: "north korea", viewValue: "Northkorea" },
// {
//   value: "north macedonia",
//   viewValue: "North Macedonia",
// },
// { value: "norway", viewValue: "Norway" },
// { value: "oman", viewValue: "Oman" },
// { value: "pakistan", viewValue: "Pakistan" },
// { value: "palau", viewValue: "Palau" },
// { value: "palestine", viewValue: "Palestine" },
// { value: "panama", viewValue: "Panama" },
// { value: "papua new guinea", viewValue: "Papua New Guinea" },
// { value: "paraguay", viewValue: "Paraguay" },
// { value: "peru", viewValue: "Peru" },
// { value: "philippines", viewValue: "Philippines" },
// { value: "poland", viewValue: "Poland" },
// { value: "portugal", viewValue: "Portugal" },
// { value: "qatar", viewValue: "Qatar" },
// { value: "republic of the congo", viewValue: "Republic of The Congo" },
// { value: "romania", viewValue: "Romania" },
// { value: "russia", viewValue: "Russia" },
// { value: "rwanda", viewValue: "Rwanda" },
// { value: "saint kitts and nevis", viewValue: "Saint kitts And Nevis" },
// { value: "saint. lucia", viewValue: "Saint Lucia" },
// {
//   value: "saint vincent and the grenadines",
//   viewValue: "Saint Vincent and the Grenadines",
// },
// { value: "samoa", viewValue: "Samoa" },
// { value: "san marino", viewValue: "San Marino" },
// { value: "sao tome and principe", viewValue: "Sao Tome and Principe" },
// { value: "saudi arabia", viewValue: "Saudi Arabia" },
// { value: "scotland", viewValue: "Scotland" },
// { value: "senegal", viewValue: "Senegal" },
// { value: "serbia", viewValue: "Serbia" },
// { value: "seychelles", viewValue: "Seychelles" },
// { value: "sierra leone", viewValue: "Sierra Leone" },
// { value: "singapore", viewValue: "Singapore" },
// { value: "sint maarten", viewValue: "Sint Maarten" },
// { value: "slovakia", viewValue: "Slovakia" },
// { value: "slovenia", viewValue: "Slovenia" },
// { value: "solomon islands", viewValue: "Solomon Islands" },
// { value: "somalia", viewValue: "Somalia" },
// { value: "south africa", viewValue: "South Africa" },
// { value: "south korea", viewValue: "South Korea" },
// { value: "south sudan", viewValue: "South Sudan" },
// { value: "spain", viewValue: "Spain" },
// { value: "sri lanka", viewValue: "Sri Lanka" },
// { value: "sudan", viewValue: "Sudan" },
// { value: "suriname", viewValue: "Suriname" },
// { value: "swaziland", viewValue: "Swaziland" },
// { value: "sweden", viewValue: "Sweden" },
// { value: "switzerland", viewValue: "Switzerland" },
// { value: "syria", viewValue: "Syria" },
// { value: "taiwan", viewValue: "Taiwan" },
// { value: "tajikistan", viewValue: "Tajikistan" },
// { value: "tanzania", viewValue: "Tanzania" },
// { value: "thailand", viewValue: "Thailand" },
// { value: "togo", viewValue: "Togo" },
// { value: "tonga", viewValue: "Tonga" },
// { value: "trinidad and tobago", viewValue: "Trinidad and Tobago" },
// { value: "tunisia", viewValue: "Tunisia" },
// { value: "turkey", viewValue: "Turkey" },
// { value: "turkmenistan", viewValue: "Turkmenistan" },
// { value: "tuvalu", viewValue: "Tuvalu" },
// { value: "uganda", viewValue: "Uganda" },
// { value: "ukraine", viewValue: "Ukraine" },
// { value: "united arab emirates", viewValue: "United Arab Emirates" },
// { value: "united kingdom", viewValue: "United kingdom" },
// { value: "united states", viewValue: "United States" },
// { value: "uruguay", viewValue: "Uruguay" },
// { value: "uzbekistan", viewValue: "Uzbekistan" },
// { value: "vanuatu", viewValue: "Vanuatu" },
// { value: "vatican city", viewValue: "Vatican City" },
// { value: "venezuela", viewValue: "Venezuela" },
// { value: "vietnam", viewValue: "Vietnam" },
// { value: "wales", viewValue: "Wales" },
// { value: "yemen", viewValue: "Yemen" },
// { value: "zambia", viewValue: "Zambia" },
// { value: "zimbabwe", viewValue: "Zimbabwe" },
// ];
