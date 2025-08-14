import React from "react";

// Import all your SVGs here
import { ReactComponent as HomeIcon } from "../assets/icons/home.svg";
import { ReactComponent as SpeedRoundedIcon } from "../assets/icons/speed.svg";
import { ReactComponent as Devices } from "../assets/icons/devices.svg";
import { ReactComponent as Settings } from "../assets/icons/settings.svg";
import { ReactComponent as Dashboard } from "../assets/icons/dashboard.svg";
import { ReactComponent as Config } from "../assets/icons/config.svg";
import { ReactComponent as Reports } from "../assets/icons/reports.svg";
import { ReactComponent as Notifications } from "../assets/icons/notifications.svg";
import { ReactComponent as Guide } from "../assets/icons/developer_guide.svg";
import { ReactComponent as LightMode } from "../assets/icons/light_mode.svg";
import { ReactComponent as DarkMode } from "../assets/icons/dark_mode.svg";
import { ReactComponent as Logs } from "../assets/icons/logs.svg";
import { ReactComponent as TableChartView } from "../assets/icons/table_chart_view.svg";
import { ReactComponent as GridView } from "../assets/icons/grid_view.svg";
import { ReactComponent as FilterList } from "../assets/icons/filter_list.svg";
import { ReactComponent as Edit } from "../assets/icons/edit.svg";
import { ReactComponent as MoreVertical } from "../assets/icons/more_vert.svg";
import { ReactComponent as LineChart } from "../assets/icons/show_chart.svg";
import { ReactComponent as RoundedLine } from "../assets/icons/multiline_chart.svg";
import { ReactComponent as Fullscreen } from "../assets/icons/fullscreen.svg";
import { ReactComponent as KeyArraowUp } from "../assets/icons/keyboard_arrow_up.svg";
import { ReactComponent as KeyArraowDown } from "../assets/icons/keyboard_arrow_down.svg";
import { ReactComponent as AddCircle } from "../assets/icons/add_circle.svg";
import { ReactComponent as Folder } from "../assets/icons/folder.svg";
import { ReactComponent as TopPanelOpen } from "../assets/icons/top_panel_open.svg";
import { ReactComponent as TopPanelClose } from "../assets/icons/top_panel_close.svg";
import { ReactComponent as Map } from "../assets/icons/map.svg";
import { ReactComponent as AppRegistration } from "../assets/icons/app_registration.svg";
import { ReactComponent as Visiblity } from "../assets/icons/visibility.svg";
import { ReactComponent as Search } from "../assets/icons/search.svg";
import { ReactComponent as Warning } from "../assets/icons/emergency_home.svg";
import { ReactComponent as Info } from "../assets/icons/info.svg";
import { ReactComponent as Critical } from "../assets/icons/critical.svg";
import { ReactComponent as HealthAndSaftey } from "../assets/icons/health_and_safety.svg";
import { ReactComponent as ArrowForwardIos } from "../assets/icons/arrow_forward_ios.svg";
import { ReactComponent as ArrowBack } from "../assets/icons/arrow_back.svg";
import { ReactComponent as ExpandMore } from "../assets/icons/expand_more.svg";
import { ReactComponent as Close } from "../assets/icons/close.svg";
import { ReactComponent as DropDown } from "../assets/icons/arrow_drop_down.svg";
import { ReactComponent as SyncAlt } from "../assets/icons/sync_alt.svg";
import { ReactComponent as Save } from "../assets/icons/save.svg";
import { ReactComponent as Apps } from "../assets/icons/apps.svg";
import { ReactComponent as Modal } from "../assets/icons/modal.svg";
import { ReactComponent as Threshold } from "../assets/icons/threshold.svg";
import { ReactComponent as Add } from "../assets/icons/add.svg";
import { ReactComponent as IpAddress } from "../assets/icons/bring_your_own_ip.svg";
import { ReactComponent as ShieldAndPerson } from "../assets/icons/shield_person.svg";
import { ReactComponent as SyncProblem } from "../assets/icons/sync_problem.svg";
import { ReactComponent as Sync } from "../assets/icons/sync.svg";
import { ReactComponent as Check } from "../assets/icons/check.svg";
import { ReactComponent as Golf } from "../assets/icons/golf.svg";
import { ReactComponent as Hub } from "../assets/icons/hub.svg";
import { ReactComponent as Security } from "../assets/icons/security.svg";
import { ReactComponent as Filter_Alt } from "../assets/icons/filter_alt.svg";
import { ReactComponent as Bolt } from "../assets/icons/bolt.svg";
import { ReactComponent as ActionKey } from "../assets/icons/action_key.svg";
import { ReactComponent as Encrypted } from "../assets/icons/encrypted.svg";
import { ReactComponent as Send } from "../assets/icons/send.svg";
import { ReactComponent as verified_user } from "../assets/icons/verified_user.svg";
import { ReactComponent as gpp_bad } from "../assets/icons/gpp_bad.svg";
import { ReactComponent as step_into } from "../assets/icons/step_into.svg";
import { ReactComponent as radio_button_checked } from "../assets/radio_button_checked.svg";
import { ReactComponent as radio_button_checked_red } from "../assets/icons/radio_button_checked_red.svg";
import { ReactComponent as radio_button_checked_cofy } from "../assets/icons/radio_button_checked_cofy.svg";
import { ReactComponent as radio_button_checked_green } from "../assets/icons/radio_button_checked_green.svg";
import { ReactComponent as radio_button_checked_default } from "../assets/icons/radio_button_checked_default.svg";
import { ReactComponent as shield } from "../assets/icons/shield_person.svg";
import { ReactComponent as left_panel_close } from "../assets/icons/left_panel_close.svg";
import { ReactComponent as Generic } from "../assets/icons/Generic.svg";
import { ReactComponent as Tunel } from "../assets/categoryIcons/Tunnel.svg";
import { ReactComponent as VoIp } from "../assets/categoryIcons/VoIP.svg";
import { ReactComponent as Mobile } from "../assets/categoryIcons/Mobile.svg";
import { ReactComponent as NetworkManagement } from "../assets/categoryIcons/NetworkManagement.svg";
import { ReactComponent as Web } from "../assets/categoryIcons/Web.svg";
import { ReactComponent as Sharehosting } from "../assets/categoryIcons/Sharehosting.svg";
import { ReactComponent as HealthAndFitness } from "../assets/categoryIcons/HealthAndFitness.svg";
import { ReactComponent as Finance } from "../assets/categoryIcons/Finance.svg";
import { ReactComponent as BooksAndMagazines } from "../assets/categoryIcons/BooksAndMagazines.svg";
import { ReactComponent as M2MIoT } from "../assets/categoryIcons/M2MIoT.svg";
import { ReactComponent as Organizers } from "../assets/categoryIcons/Organizers.svg";
import { ReactComponent as DateRange } from "../assets/icons/date_range.svg";
import { ReactComponent as Browsers } from "../assets/categoryIcons/Browsers.svg";
import { ReactComponent as Wallet } from "../assets/categoryIcons/Wallet.svg";
import { ReactComponent as SmartHome } from "../assets/categoryIcons/SmartHome.svg";
import { ReactComponent as FoodAndDrink } from "../assets/categoryIcons/FoodAndDrink.svg";
import { ReactComponent as PeerToPeer } from "../assets/categoryIcons/P2P.svg";
import { ReactComponent as Business } from "../assets/categoryIcons/Business.svg";
import { ReactComponent as Messaging } from "../assets/categoryIcons/Messaging.svg";
import { ReactComponent as RemoteControl } from "../assets/categoryIcons/RemoteControl.svg";
import { ReactComponent as Database } from "../assets/categoryIcons/Database.svg";
import { ReactComponent as Conference } from "../assets/categoryIcons/Conference.svg";
import { ReactComponent as AdvertisementAnalyticService } from "../assets/categoryIcons/AdvertisementAnalyticService.svg";
import { ReactComponent as CloudCdnService } from "../assets/categoryIcons/CloudCdnService.svg";
import { ReactComponent as TravelAndTransportation } from "../assets/categoryIcons/TravelAndTransportation.svg";
import { ReactComponent as AudioEntertainment } from "../assets/categoryIcons/AudioEntertainment.svg";
import { ReactComponent as DeviceSecurity } from "../assets/categoryIcons/DeviceSecurity.svg";
import { ReactComponent as EnterpriseServices } from "../assets/categoryIcons/EnterpriseServices.svg";
import { ReactComponent as Removed } from "../assets/categoryIcons/Removed.svg";
import { ReactComponent as CertificateAuthority } from "../assets/categoryIcons/CertificateAuthority.svg";
import { ReactComponent as DevelopmentToolsAndServices } from "../assets/categoryIcons/DevelopmentToolsAndServices.svg";
import { ReactComponent as Gaming } from "../assets/categoryIcons/Gaming.svg";
import { ReactComponent as ECommerce } from "../assets/categoryIcons/ECommerce.svg";
import { ReactComponent as Streaming } from "../assets/categoryIcons/Streaming.svg";
import { ReactComponent as Mail } from "../assets/categoryIcons/Mail.svg";
import { ReactComponent as FileTransfer } from "../assets/categoryIcons/FileTransfer.svg";
import { ReactComponent as Social } from "../assets/categoryIcons/Social.svg";
import { ReactComponent as Industrial } from "../assets/categoryIcons/Industrial.svg";
import { ReactComponent as News } from "../assets/categoryIcons/News.svg";
import { ReactComponent as Navigation } from "../assets/categoryIcons/Navigation.svg";
import { ReactComponent as Pornography } from "../assets/categoryIcons/Pornography.svg";
import { ReactComponent as Education } from "../assets/categoryIcons/Education.svg";
import { ReactComponent as MultimediaServices } from "../assets/categoryIcons/MultimediaServices.svg";
import { ReactComponent as AppStoresUpdates } from "../assets/categoryIcons/AppStoresUpdates.svg";
import { ReactComponent as Moved } from "../assets/categoryIcons/Moved.svg";
import { ReactComponent as VirtualAndAugmentedReality } from "../assets/categoryIcons/VirtualAndAugmentedReality.svg";
import { ReactComponent as SearchEngine } from "../assets/categoryIcons/SearchEngine.svg";
import { ReactComponent as Deprecated } from "../assets/categoryIcons/Deprecated.svg";
import { ReactComponent as Delete } from "../assets/icons/delete.svg";
import { ReactComponent as User } from "../assets/icons/person.svg";
import { ReactComponent as UserGroup } from "../assets/icons/user_group.svg";
import { ReactComponent as LoginBackground } from "../assets/icons/login_background.svg";
import { ReactComponent as VisibilityOff } from "../assets/icons/visibility_off.svg";
import { ReactComponent as Account } from "../assets/icons/account_circle.svg";
import { ReactComponent as ManageAccounts } from "../assets/icons/manage_accounts.svg";
import { ReactComponent as Logout } from "../assets/icons/logout.svg";
import { ReactComponent as List } from "../assets/icons/list.svg";
import { ReactComponent as drag_indicator } from "../assets/icons/drag_indicator.svg";
import { ReactComponent as InputHdmi } from "../assets/icons/settings_input_hdmi.svg";
import { ReactComponent as Nat } from "../assets/icons/nat.svg";
import { ReactComponent as DeployedCode } from "../assets/icons/deployed_code.svg";
import { ReactComponent as LeftPanelOpen } from "../assets/icons/left_panel_open.svg";
import { ReactComponent as Preliminary } from "../assets/icons/preliminary.svg";
import { ReactComponent as Pace } from "../assets/icons/pace.svg";
import { ReactComponent as Acute } from "../assets/icons/acute.svg";
import { ReactComponent as TrendingUp } from "../assets/icons/trending_up.svg";
import { ReactComponent as TrendingDown } from "../assets/icons/trending_down.svg";
import { ReactComponent as TrendingFlat } from "../assets/icons/trending_flat.svg";
import { ReactComponent as Maximize } from "../assets/icons/maximize.svg";
import { ReactComponent as Minimize } from "../assets/icons/minimize.svg";
import { ReactComponent as ArrowDropDown } from "../assets/icons/arrow_drop_down.svg";
import { ReactComponent as Rule } from "../assets/icons/rule.svg";
import { ReactComponent as Restart } from "../assets/icons/restart.svg";
import { ReactComponent as ChevronRight } from "../assets/icons/chevron_right.svg";
import { ReactComponent as ChevronLeft } from "../assets/icons/chevron_left.svg";
import { ReactComponent as SettingsInputHdmi } from "../assets/icons/settings_input_hdmi.svg";
import { ReactComponent as Bell } from "../assets/icons/bell.svg";
import { ReactComponent as LastPage } from "../assets/icons/last_page.svg";
import { ReactComponent as FirstPage } from "../assets/icons/first_page.svg";
import { ReactComponent as keyArrowLeft } from "../assets/icons/keyboard_arrow_left.svg";
import { ReactComponent as keyArrowRight } from "../assets/icons/keyboard_arrow_right.svg";
import { ReactComponent as Public } from "../assets/icons/public.svg";
import { ReactComponent as Widgets } from "../assets/icons/widgets.svg";
import { ReactComponent as mainLogo } from "../assets/icons/main_logo.svg";
import { ReactComponent as Cards } from "../assets/icons/cards.svg";
import { ReactComponent as LaptopMac } from "../assets/icons/laptop_mac.svg";
import { ReactComponent as WebTraffic } from "../assets/icons/web-traffic.svg";
import { ReactComponent as PersonBook } from "../assets/icons/person_book.svg";
import { ReactComponent as BugsReports } from "../assets/icons/bug_report.svg";
import { ReactComponent as Menu } from "../assets/icons/menu.svg";
import { ReactComponent as SystemUpdate } from "../assets/icons/system_update.svg";
import { ReactComponent as ShieldLock } from "../assets/icons/shield_lock.svg";
import { ReactComponent as SettingsBrightness } from "../assets/icons/settings_brightness.svg";
import { ReactComponent as InsertChart } from "../assets/icons/insert_chart.svg";
import { ReactComponent as EventNote } from "../assets/icons/event_note.svg";
import { ReactComponent as Download_2 } from "../assets/icons/download_2.svg";
import { ReactComponent as FluentResponse } from "../assets/icons/fluent-mdl2_responses-menu.svg";
import { ReactComponent as FluentRequest } from "../assets/icons/fluent_request.svg";
import { ReactComponent as GlobeUser } from "../assets/icons/gis_globe-user.svg";
import { ReactComponent as CheckCircle } from "../assets/icons/check_circle.svg";
import { ReactComponent as Clear } from "../assets/icons/clear.svg";
import { ReactComponent as Storgae } from "../assets/icons/storage.svg";
import { ReactComponent as PersonSearch } from "../assets/icons/person_search.svg";
import { ReactComponent as InfoOutline } from "../assets/icons/info-outline.svg";
import { ReactComponent as TcpSyn } from "../assets/icons/tcp_syn.svg";
import { ReactComponent as Description } from "../assets/icons/description.svg";
import { ReactComponent as Draft } from "../assets/icons/draft.svg";
import { ReactComponent as UrlFile } from "../assets/icons/url_file.svg";
import { ReactComponent as Image } from "../assets/icons/image.svg";
import { ReactComponent as Upload } from "../assets/icons/upload.svg";
import { ReactComponent as AttachFiles } from "../assets/icons/attach_file.svg";
import { ReactComponent as ArrowUpward } from "../assets/icons/arrow_upward.svg";
import { ReactComponent as Throughput } from "../assets/icons/throughput.svg";
import { ReactComponent as PacketLoss } from "../assets/icons/packetLoss.svg";
import { ReactComponent as Latency } from "../assets/icons/latency.svg";
import { ReactComponent as RxBytes } from "../assets/icons/rxBytes.svg";
import { ReactComponent as TxBytes } from "../assets/icons/txBytes.svg";
import { ReactComponent as Jitter } from "../assets/icons/jitter.svg";
import { ReactComponent as NoDataLogo } from "../assets/icons/noDataLogo.svg";
import { ReactComponent as WindowSize } from "../assets/icons/windowSize.svg";
import { ReactComponent as BlockedSessions } from "../assets/icons/blockedSessions.svg";
import { ReactComponent as Retransmission } from "../assets/icons/retransmission.svg";
import { ReactComponent as TransactionTime } from "../assets/icons/transactionTime.svg";
import { ReactComponent as ServerDelay } from "../assets/icons/serverDelay.svg";
import { ReactComponent as WebFilter } from "../assets/icons/WebFilter.svg";
import { ReactComponent as DpiPolicy } from "../assets/icons/dpiPolicy.svg";
import { ReactComponent as Profile } from "../assets/icons/profile.svg";
import { ReactComponent as TableRows } from "../assets/icons/table_rows.svg";
import { ReactComponent as Alarm } from "../assets/icons/alarm.svg";
import { ReactComponent as Manufacturing } from "../assets/icons/manufacturing.svg";
import { ReactComponent as File07 } from "../assets/icons/file-07.svg";
import { ReactComponent as Shunting } from "../assets/icons/shunting.svg";
import { ReactComponent as PcapGenerator } from "../assets/icons/pcap-generator.svg";

// Application Icon Imports
import { ReactComponent as Facebook } from "../assets/applicationIcons/Facebook.svg";
import { ReactComponent as Flickr } from "../assets/applicationIcons/flickr.svg";
import { ReactComponent as Instagram } from "../assets/applicationIcons/instagram.svg";
import { ReactComponent as Netflix } from "../assets/applicationIcons/netflix.svg";
import { ReactComponent as Spotify } from "../assets/applicationIcons/spotify.svg";
import { ReactComponent as Tiktok } from "../assets/applicationIcons/tiktok.svg";
import { ReactComponent as Tinder } from "../assets/applicationIcons/tinder.svg";
import { ReactComponent as Twitch } from "../assets/applicationIcons/twitch.svg";
import { ReactComponent as Vimeo } from "../assets/applicationIcons/vimeo.svg";
import { ReactComponent as Youtube } from "../assets/applicationIcons/youtube.svg";
import { ReactComponent as Straight } from "../assets/icons/straight.svg";
import { ReactComponent as Location } from "../assets/icons/location.svg";
import { ReactComponent as ViewMore } from "../assets/icons/view_more.svg";
import { ReactComponent as Page } from "../assets/icons/Page.svg";
import { ReactComponent as Refresh } from "../assets/icons/refresh.svg";
import { ReactComponent as PowerSettings } from "../assets/icons/power_settings.svg";
import { ReactComponent as UploadFile } from "../assets/icons/upload_file.svg";
import { ReactComponent as AnnotationAlerts } from "../assets/icons/annotation-alert.svg";
import { ReactComponent as Lock } from "../assets/icons/lock.svg";
import { ReactComponent as TaskAlt } from "../assets/icons/task_alt.svg";
import { ReactComponent as Schedule } from "../assets/icons/schedule.svg";
import { ReactComponent as PlayArrow } from "../assets/icons/play_arrow.svg";
import { ReactComponent as Stop } from "../assets/icons/stop.svg";
import { ReactComponent as Monitor } from "../assets/icons/monitor.svg";
import { ReactComponent as Cached } from "../assets/icons/cached.svg";
import { ReactComponent as Container } from "../assets/icons/container.svg";
import { ReactComponent as SignalCellular } from "../assets/icons/signal_cellular.svg";
import { ReactComponent as Terminal } from "../assets/icons/terminal.svg";
import { ReactComponent as PenSize } from "../assets/icons/pen_size.svg";
import { ReactComponent as Pause } from "../assets/icons/pause.svg";
import { ReactComponent as DescriptionOutline } from "../assets/icons/description_outline.svg";

//Security Icon Imports
import { ReactComponent as HighRisk } from "../assets/securityIcons/high_risk.svg";
import { ReactComponent as LowRisk } from "../assets/securityIcons/low_risk.svg";
import { ReactComponent as ModerateRisk } from "../assets/securityIcons/moderate_risk.svg";
import { ReactComponent as InThreat } from "../assets/securityIcons/in_threat.svg";
import { ReactComponent as Safe } from "../assets/securityIcons/safe.svg";
import { ReactComponent as Suspisious } from "../assets/securityIcons/suspicious.svg";
import { ReactComponent as Trustworthy } from "../assets/securityIcons/trustworthy.svg";

import type { IconName } from "../utils/types";
import type { ButtonProps } from "@mui/material";

// Define a type for the icon names

// Props type
interface IconProps extends ButtonProps {
  icon: IconName;
  className?: string;
  style?: React.CSSProperties;
}
// src/components/Icon.tsx

// Mapping from icon names to icon components
const icons = {
  serverDelay: ServerDelay,
  transactionTime: TransactionTime,
  retransmission: Retransmission,
  blockedSessions: BlockedSessions,
  windowSize: WindowSize,
  jitter: Jitter,
  txBytes: TxBytes,
  rxBytes: RxBytes,
  latency: Latency,
  packetLoss: PacketLoss,
  throughput: Throughput,
  checkCircle: CheckCircle,
  clear: Clear,
  tcpSyn: TcpSyn,
  description: Description,
  draft: Draft,
  upload: Upload,
  storage: Storgae,
  mainLogo: mainLogo,
  personSearch: PersonSearch,
  fluentRequest: FluentRequest,
  fluentResponse: FluentResponse,
  globeUser: GlobeUser,
  cards: Cards,
  download_2: Download_2,
  menu: Menu,
  attachFiles: AttachFiles,
  infoOutline: InfoOutline,
  eventNote: EventNote,
  shieldLock: ShieldLock,
  systemUpdate: SystemUpdate,
  settingsBrightness: SettingsBrightness,
  insertChart: InsertChart,
  personBook: PersonBook,
  laptopMac: LaptopMac,
  webTraffic: WebTraffic,
  bugsReports: BugsReports,
  account: Account,
  restart: Restart,
  public: Public,
  widgets: Widgets,
  settingsInputHdmi: SettingsInputHdmi,
  lastPage: LastPage,
  firstPage: FirstPage,
  arrowLeft: keyArrowLeft,
  arrowRight: keyArrowRight,
  trendingUp: TrendingUp,
  trendingDown: TrendingDown,
  trendingFlat: TrendingFlat,
  maximize: Maximize,
  minimize: Minimize,
  arrowDropDown: ArrowDropDown,
  bell: Bell,
  nat: Nat,
  deployedCode: DeployedCode,
  manageAccounts: ManageAccounts,
  logout: Logout,
  loginBg: LoginBackground,
  home: HomeIcon,
  devices: Devices,
  speed: SpeedRoundedIcon,
  settings: Settings,
  user: User,
  userGroup: UserGroup,
  dashboard: Dashboard,
  config: Config,
  reports: Reports,
  guide: Guide,
  rule: Rule,
  syncAlt: SyncAlt,
  notifications: Notifications,
  light_mode: LightMode,
  dark_mode: DarkMode,
  logs: Logs,
  table_chart_view: TableChartView,
  grid_view: GridView,
  filter_list: FilterList,
  edit: Edit,
  more_vert: MoreVertical,
  sharp_edge: LineChart,
  rounded_edge: RoundedLine,
  fullscreen: Fullscreen,
  keyboard_arrow_up: KeyArraowUp,
  keyboard_arrow_down: KeyArraowDown,
  chevronRight: ChevronRight,
  chevronLeft: ChevronLeft,
  add_circle: AddCircle,
  folder: Folder,
  top_panel_open: TopPanelOpen,
  top_panel_close: TopPanelClose,
  map: Map,
  inputHdmi: InputHdmi,
  app_registration: AppRegistration,
  visibility: Visiblity,
  visiblityOff: VisibilityOff,
  search: Search,
  warning: Warning,
  info: Info,
  preliminary: Preliminary,
  pace: Pace,
  acute: Acute,
  critical: Critical,
  HealthAndSaftey: HealthAndSaftey,
  arrowForwardIos: ArrowForwardIos,
  ExpandMore: ExpandMore,
  dropDown: DropDown,
  close: Close,
  save: Save,
  apps: Apps,
  modalSpiral: Modal,
  threshold: Threshold,
  ipAddress: IpAddress,
  add: Add,
  shiledAndPerson: ShieldAndPerson,
  sync: Sync,
  syncProblem: SyncProblem,
  hub: Hub,
  check: Check,
  security: Security,
  filter_alt: Filter_Alt,
  bolt: Bolt,
  actionKey: ActionKey,
  encrypted: Encrypted,
  send: Send,
  verifiedUser: verified_user,
  gppBad: gpp_bad,
  stepInto: step_into,
  radiobuttonchecked: radio_button_checked,
  radiobuttonRed: radio_button_checked_red,
  radiobuttonCofy: radio_button_checked_cofy,
  radiobuttonGreen: radio_button_checked_green,
  radiobuttoncheckedDefault: radio_button_checked_default,
  shield: shield,
  leftPanelClose: left_panel_close,
  leftPanelOpen: LeftPanelOpen,
  generic: Generic,
  tunel: Tunel,
  voip: VoIp,
  mobile: Mobile,
  networkmanagement: NetworkManagement,
  web: Web,
  sharehosting: Sharehosting,
  healthandfitness: HealthAndFitness,
  finance: Finance,
  booksmagazines: BooksAndMagazines,
  m2miot: M2MIoT,
  organizers: Organizers,
  browsers: Browsers,
  list: List,
  wallet: Wallet,
  smarthome: SmartHome,
  fooddrink: FoodAndDrink,
  peerToPeer: PeerToPeer,
  business: Business,
  messaging: Messaging,
  remotecontrol: RemoteControl,
  database: Database,
  conference: Conference,
  deprecated: Deprecated,
  advertisementanalyticservice: AdvertisementAnalyticService,
  cloucdnservice: CloudCdnService,
  traveltransportation: TravelAndTransportation,
  audioentertainment: AudioEntertainment,
  devicesecurity: DeviceSecurity,
  enterpriseservices: EnterpriseServices,
  removed: Removed,
  certificateauthority: CertificateAuthority,
  developmenttoolsservices: DevelopmentToolsAndServices,
  gaming: Gaming,
  ecommerce: ECommerce,
  streaming: Streaming,
  mail: Mail,
  filetransfer: FileTransfer,
  social: Social,
  industrial: Industrial,
  news: News,
  navigation: Navigation,
  pornography: Pornography,
  education: Education,
  multimediaservices: MultimediaServices,
  appStoresupdates: AppStoresUpdates,
  moved: Moved,
  virtualaugmentedreality: VirtualAndAugmentedReality,
  searchengine: SearchEngine,
  dateRange: DateRange,
  delete: Delete,
  golf: Golf,
  dragindicator: drag_indicator,
  image: Image,
  urlFile: UrlFile,
  arrowUpward: ArrowUpward,
  facebook: Facebook,
  flickr: Flickr,
  instagram: Instagram,
  netflix: Netflix,
  spotify: Spotify,
  tiktok: Tiktok,
  tinder: Tinder,
  twitch: Twitch,
  vimeo: Vimeo,
  youtube: Youtube,
  noDataLogo: NoDataLogo,
  webFilter: WebFilter,
  highRisk: HighRisk,
  lowRisk: LowRisk,
  moderateRisk: ModerateRisk,
  inThreat: InThreat,
  safe: Safe,
  suspisious: Suspisious,
  trustworthy: Trustworthy,
  straightUpwards: Straight,
  arrowBack: ArrowBack,
  location: Location,
  viewMore: ViewMore,
  page: Page,
  dpiPolicy: DpiPolicy,
  profile: Profile,
  refresh: Refresh,
  tableRows: TableRows,
  alarm: Alarm,
  manufacturing: Manufacturing,
  powerSettings: PowerSettings,
  file07: File07,
  shunting: Shunting,
  uploadFile: UploadFile,
  annotationAlerts: AnnotationAlerts,
  lock: Lock,
  taskAlt: TaskAlt,
  schedule: Schedule,
  pcapGenerator: PcapGenerator,
  playArrow: PlayArrow,
  stop: Stop,
  monitor: Monitor,
  cached: Cached,
  container: Container,
  signalCellular: SignalCellular,
  terminal: Terminal,
  penSize: PenSize,
  pause: Pause,
  descriptionOutline: DescriptionOutline,
};

const SvgComponent: React.FC<IconProps> = ({ icon, className, style }) => {
  const SvgIcon = icons[icon]; // Ensure correct typing

  return <SvgIcon className={className} style={style} />;
};

export default SvgComponent;
