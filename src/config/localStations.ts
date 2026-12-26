// src/config/localStations.ts
import type { RadioStation } from '@/types/radio'
import { qtfmLogos } from './stationLogos'
import { nameLogos } from './nameLogos'
import { streamLogos } from './streamLogos'
import { generateIconDataUrl } from '@/utils/iconGenerator'

// 原始数据（您提供的列表，每行格式：名称,URL）
const rawData = `
中国之声,https://satellitepull.cnr.cn/live/wxzgzs/playlist.m3u8
经济之声,https://satellitepull.cnr.cn/live/wxjjzs/playlist.m3u8
音乐之声,https://satellitepull.cnr.cn/live/wxyyzs/playlist.m3u8
经典音乐广播,https://satellitepull.cnr.cn/live/wxdszs/playlist.m3u8
中国交通广播,https://satellitepull.cnr.cn/live/wxzgjtgb/playlist.m3u8
文艺之声,https://satellitepull.cnr.cn/live/wxwyzs/playlist.m3u8
老年之声,https://satellitepull.cnr.cn/live/wxlnzs/playlist.m3u8
中国乡村之声,https://satellitepull.cnr.cn/live/wxxczs/playlist.m3u8
台海之声,https://satellitepull.cnr.cn/live/wxzhzs/playlist.m3u8
神州之声,https://satellitepull.cnr.cn/live/wxszzs/playlist.m3u8
环球资讯广播,https://sk.cri.cn/905.m3u8
华语环球广播,https://sk.cri.cn/hyhq.m3u8
CCTV-1综合伴音,https://piccpndali.v.myalicdn.com/audio/cctv1_2.m3u8
CCTV-2财经伴音,https://piccpndali.v.myalicdn.com/audio/cctv2_2.m3u8
CCTV-3综艺伴音,https://piccpndali.v.myalicdn.com/audio/cctv3_2.m3u8
CCTV-4中文国际伴音,https://piccpndali.v.myalicdn.com/audio/cctv4_2.m3u8
CCTV-4中文国际美洲伴音,https://piccpndali.v.myalicdn.com/audio/cctvamerica_2.m3u8
CCTV-4中文国际欧洲伴音,https://piccpndali.v.myalicdn.com/audio/cctveurope_2.m3u8
CCTV-5体育伴音,https://piccpndali.v.myalicdn.com/audio/cctv5_2.m3u8
CCTV-5+体育赛事伴音,https://piccpndali.v.myalicdn.com/audio/cctv5plus_2.m3u8
CCTV-6电影频道伴音,https://piccpndali.v.myalicdn.com/audio/cctv6_2.m3u8
CCTV-7国防军事伴音,https://piccpndali.v.myalicdn.com/audio/cctv7_2.m3u8
CCTV-8电视剧伴音,https://piccpndali.v.myalicdn.com/audio/cctv8_2.m3u8
CCTV-9纪录伴音,https://piccpndali.v.myalicdn.com/audio/cctv9_2.m3u8
CCTV-10科教伴音,https://piccpndali.v.myalicdn.com/audio/cctv10_2.m3u8
CCTV-11戏曲伴音,https://piccpndali.v.myalicdn.com/audio/cctv11_2.m3u8
CCTV-12社会与法伴音,https://piccpndali.v.myalicdn.com/audio/cctv12_2.m3u8
CCTV-13 新闻（伴音）,https://piccpndali.v.myalicdn.com/audio/cctv13_2.m3u8
CCTV-15音乐伴音,https://piccpndali.v.myalicdn.com/audio/cctv15_2.m3u8
CCTV农业节目伴音,https://piccpndali.v.myalicdn.com/audio/cctv17_2.m3u8
CCTV-少儿伴音,https://piccpndali.v.myalicdn.com/audio/cctv14_2.m3u8
CCTV奥林匹克伴音,https://piccpndali.v.myalicdn.com/audio/cctv16_2.m3u8
安徽卫视伴音,https://piccpndali.v.myalicdn.com/audio/anhui_2.m3u8
北京卫视伴音,https://piccpndali.v.myalicdn.com/audio/btv1_2.m3u8
重庆卫视伴音,https://piccpndali.v.myalicdn.com/audio/chongqing_2.m3u8
东方卫视伴音,https://piccpndali.v.myalicdn.com/audio/dongfang_2.m3u8
福建东南卫视伴音,https://piccpndali.v.myalicdn.com/audio/dongnan_2.m3u8
甘肃卫视伴音,https://piccpndali.v.myalicdn.com/audio/gansu_2.m3u8
广东卫视伴音,https://piccpndali.v.myalicdn.com/audio/guangdong_2.m3u8
广西卫视伴音,https://piccpndali.v.myalicdn.com/audio/guangxi_2.m3u8
贵州卫视伴音,https://piccpndali.v.myalicdn.com/audio/guizhou_2.m3u8
海南卫视伴音,https://piccpndali.v.myalicdn.com/audio/travel_2.m3u8
河北卫视伴音,https://piccpndali.v.myalicdn.com/audio/hebei_2.m3u8
河南卫视伴音,https://piccpndali.v.myalicdn.com/audio/henan_2.m3u8
黑龙江卫视伴音,https://piccpndali.v.myalicdn.com/audio/heilongjiang_2.m3u8
湖北卫视伴音,https://piccpndali.v.myalicdn.com/audio/hubei_2.m3u8
吉林卫视伴音,https://piccpndali.v.myalicdn.com/audio/jilin_2.m3u8
江西卫视伴音,https://piccpndali.v.myalicdn.com/audio/jiangxi_2.m3u8
辽宁卫视伴音,https://piccpndali.v.myalicdn.com/audio/liaoning_2.m3u8
内蒙古卫视伴音,https://piccpndali.v.myalicdn.com/audio/neimenggu_2.m3u8
宁夏卫视伴音,https://piccpndali.v.myalicdn.com/audio/ningxia_2.m3u8
青海卫视伴音,https://piccpndali.v.myalicdn.com/audio/qinghai_2.m3u8
人间卫视,https://5ddce30eb4b55.streamlock.net/bltvhd/bltv1/chunklist_w511254805.m3u8
山东卫视伴音,https://piccpndali.v.myalicdn.com/audio/shandong_2.m3u8
山西卫视伴音,https://piccpndali.v.myalicdn.com/audio/shan1xi_2.m3u8
山西综合广播 FM90.4,https://livehhhttps.sxrtv.com/lsdream/LZirMiy/h3vhZgr.m3u8
山西经济广播 FM95.8,https://livehhhttps.sxrtv.com/lsdream/ShhImpz/s2kihgI.m3u8
山西健康之声 FM105.9,https://livehhhttps.sxrtv.com/lsdream/ZXd18m6/656gXg1.m3u8
山西交通广播 FM88.0,https://livehhhttps.sxrtv.com/lsdream/E0fzoNN/p4ng0gz.m3u8
山西农村广播 AM603,https://livehhhttps.sxrtv.com/lsdream/b76X89S/a72e7gX.m3u8
山西文艺广播 FM101.5,https://livehhhttps.sxrtv.com/lsdream/fSd88q5/c40hSg8.m3u8
山西音乐广播 FM94.0,https://livehhhttps.sxrtv.com/lsdream/B69dQ5S/389d6gm.m3u8
山西故事广播 FM88.6,https://livehhhttps.sxrtv.com/lsdream/2qcOq3f/x5ffqgO.m3u8
陕西卫视伴音,https://piccpndali.v.myalicdn.com/audio/shan3xi_2.m3u8
四川卫视伴音,https://piccpndali.v.myalicdn.com/audio/sichuan_2.m3u8
西藏卫视伴音,https://piccpndali.v.myalicdn.com/audio/xizang_2.m3u8
新疆卫视伴音,https://piccpndali.v.myalicdn.com/audio/xinjiang_2.m3u8
云南卫视伴音,https://piccpndali.v.myalicdn.com/audio/yunnan_2.m3u8
安徽交通广播,https://satellitepull.cnr.cn/live/wxahjtgb/playlist.m3u8
巴赫电台,https://rscdn.ajmide.com/r_3146/nglive_3146.m3u8
白银新闻综合广播,https://play.kankanlive.com/live/1720516773210367.m3u8
百色音乐广播 FM87.6,https://vod.bsyjrb.cn/live/82c95bdd98f2.m3u8
百色综合广播 FM105.2,https://vod.bsyjrb.cn/live/9cb859019bb6.m3u8
北部湾之声,https://stream.bbrtv.com:10443/hls/_6ax4Y1MR/_6ax4Y1MR_live.m3u8
北京顺义区广播FM92.9,https://livesy.chinamcache.com/live/gb01.m3u8
贝多芬电台,https://rscdn.ajmide.com/r_3145/nglive_3145.m3u8
昌黎广播 FM97.8,https://jwcdnqx.hebyun.com.cn/live/clxrmtzxzhgb/1500k/tzwj_video.m3u8
大连老友之声广播,https://livepull.dlrm.cn/dlrm/0f7ecdf4-629d-458a-ab20-bfdb6618cec3.m3u8?txSecret=f211e4ab812934736a9f6f9f5bc16db120c49ee0a75220fed3db295ea1ca8fa5&txTime=8FAFDD5C
大连体育广播,https://livepull.dlrm.cn/dlrm/86f877fd-e5d0-4823-b11f-c5d2e5575360.m3u8?txSecret=62ed476b071c96afead53417b6fd0f113fac9a2c3988b8ad191b553595a56fb4&txTime=8FB42079
大竹综合广播,https://lmt.dazhutv.cn/live3/live3.m3u8
定西交通广播,https://play.kankanlive.com/live/1745231947900292.m3u8
定西综合广播,https://play.kankanlive.com/live/1745232015441290.m3u8
敦煌之声,https://play.kankanlive.com/live/1698383289889932.m3u8
鄂尔多斯汉语综合广播,https://live.nxw.org.cn/lsdream/oRu0aoe/4096/live.m3u8
鄂尔多斯文体交通广播,https://live.nxw.org.cn/lsdream/H2qFv3M/4096/live.m3u8
风声电台,https://rscdn.ajmide.com/r_3164/nglive_3164.m3u8
佛山电台真爱946,https://radiopull.radiofoshan.com.cn/live/1400389414_BSID_46_audio.m3u8
佛山电台FM94.6真爱946,https://radiopull.radiofoshan.com.cn/live/1400389414_BSID_42_audio.m3u8
佛山南海广播,https://radiopull.radiofoshan.com.cn/live/1400820947_BSID_42_audio.m3u8
佛山顺德广播,https://radiopull.radiofoshan.com.cn/live/1400820947_BSID_44_audio.m3u8
佛山综合广播,https://radiopull.radiofoshan.com.cn/live/1400820947_BSID_46_audio.m3u8
抚顺经济交通广播,https://rscdn.ajmide.com/r_1798/nglive_1798.m3u8
抚顺音乐广播,https://rscdn.ajmide.com/r_1801/nglive_1801.m3u8
抚顺综合广播,https://rscdn.ajmide.com/r_1800/nglive_1800.m3u8
甘南综合广播,https://play.kankanlive.com/live/1715588420818938.m3u8
甘肃交通广播,https://rscdn.ajmide.com/r_1224/nglive_1224.m3u8
甘肃农村广播,https://rscdn.ajmide.com/r_1246/nglive_1246.m3u8
甘肃新闻综合广播,https://rscdn.ajmide.com/r_1249/nglive_1249.m3u8
甘孜康巴藏语综合广播,https://m3u8channel.ganzitv.com/nmip-media/audiolive/audio100645/playlist.m3u8
高平综合广播 FM88.5,https://live.gprmt.cn/aac_FM885/playlist.m3u8
广安交通旅游广播,https://live1.gatv.com.cn:90/live/LYJT.m3u8
广安综合广播,https://live1.gatv.com.cn:90/live/xwgb.m3u8
广德综合广播 FM89.3,https://live.gdtv.ah.cn/live/FM893.m3u8
广西交通广播,https://stream.bbrtv.com:10443/hls/scGbVLJGR/scGbVLJGR_live.m3u8
广西教育广播,https://stream.bbrtv.com:10443/hls/I7LJVL1Gg/I7LJVL1Gg_live.m3u8
广西经济广播,https://stream.bbrtv.com:10443/hls/wrr24LJGR/wrr24LJGR_live.m3u8
广西文艺广播,https://stream.bbrtv.com:10443/hls/rCjJ4Y1MR/rCjJ4Y1MR_live.m3u8
广西综合广播,https://stream.bbrtv.com:10443/hls/sIoyCf1Gg/sIoyCf1Gg_live.m3u8
广州青少年广播,https://rscdn.ajmide.com/r_1090/nglive_1090.m3u8
贵港综合广播 金曲1019,https://play-a2.quklive.com/live/1763082752100268.m3u8
海口旅游交通广播,https://live2.hkbtv.cn/live/fm954.m3u8
海口生活广播 FM104.4,https://live2.hkbtv.cn/live/fm1044.m3u8
海口音乐广播 WHIZRADIO,https://live2.hkbtv.cn/live/fm916.m3u8
海口综合广播 FM101.8,https://live2.hkbtv.cn/live/fm1018.m3u8
海浪电台,https://rscdn.ajmide.com/r_3137/nglive_3137.m3u8
好学电台,https://rscdn.ajmide.com/r_3844/nglive_3844.m3u8
合肥文旅广播,https://rscdn.ajmide.com/r_175/nglive_175.m3u8
河北交通广播,https://radio.pull.hebtv.com/live/hebjt.m3u8
河北经济广播（故事广播）,https://radio.pull.hebtv.com/live/hebjj.m3u8
河北旅游文化广播,https://radio.pull.hebtv.com/live/hebly.m3u8
河北农民广播,https://radio.pull.hebtv.com/live/hebnczx.m3u8
河北汽车音乐台,https://radio.pull.hebtv.com/live/hebqcyy.m3u8
河北生活广播,https://radio.pull.hebtv.com/live/hebshzx.m3u8
河北文艺广播,https://radio.pull.hebtv.com/live/hebwy.m3u8
河北音乐广播,https://radio.pull.hebtv.com/live/hebyy.m3u8
河北综合广播,https://radio.pull.hebtv.com/live/hebzh.m3u8
河南交通广播,https://stream.hndt.com/live/jiaotong/playlist.m3u8
河南教育广播,https://stream.hndt.com/live/jiaoyu/playlist.m3u8
河南经济广播,https://stream.hndt.com/live/jingji/playlist.m3u8
河南旅游广播,https://stream.hndt.com/live/sijiache/playlist.m3u8
河南戏曲广播,https://stream.hndt.com/live/yule/playlist.m3u8
河南新闻广播,https://stream.hndt.com/live/xinwen/playlist.m3u8
河南信息广播,https://stream.hndt.com/live/leling/playlist.m3u8
河南音乐广播,https://stream.hndt.com/live/yinyue/playlist.m3u8
河南影视广播,https://stream.hndt.com/live/yingshi/playlist.m3u8
怀柔综合广播,https://pili-live-hls-bjhr-tv.huairtv.com/bjhr-tv/FM101.m3u8?sign=7f858402fef017cb7676deacd1835b4f&t=69bb65a3
淮北综合广播,https://rscdn.ajmide.com/r_2445/nglive_2445.m3u8
会宁综合广播,https://play.kankanlive.com/live/1721805639071291.m3u8
火声电台,https://rscdn.ajmide.com/r_3161/nglive_3161.m3u8
吉林健康娱乐广播 老歌听不够，经典永流传,https://live-jlr.jlntv.cn/live/fm1019.m3u8
吉林交通广播,https://live-jlr.jlntv.cn/live/fm1038.m3u8
吉林经济广播 老年频率,https://live-jlr.jlntv.cn/live/fm953.m3u8
吉林旅游广播,https://live-jlr.jlntv.cn//live/fm1033.m3u8
吉林乡村广播,https://live-jlr.jlntv.cn/live/fm976.m3u8
吉林新闻综合广播,https://live-jlr.jlntv.cn//live/am738.m3u8
吉林音乐广播 东北亚音乐台,https://live-jlr.jlntv.cn/live/fm927.m3u8
吉林资讯广播,https://live-jlr.jlntv.cn/live/fm1001.m3u8
吉首综合广播飞扬101,https://liveplay-srs.voc.com.cn/hls/broadcast/143_a544b7.m3u8
嘉善新闻综合广播,https://p2hs.vzan.com/slowlive/389856315099073802/live.m3u8
嘉峪关交通广播,https://play.kankanlive.com/live/1677655747873919.m3u8
嘉峪关综合广播,https://play.kankanlive.com/live/1754366461934397.m3u8
金华对农广播,https://rscdn.ajmide.com/r_1348/nglive_1348.m3u8
金华交通音乐广播,https://rscdn.ajmide.com/r_1345/nglive_1345.m3u8
金华综合广播,https://rscdn.ajmide.com/r_1346/nglive_1346.m3u8
金融青年电台,https://rscdn.ajmide.com/r_3836/nglive_3836.m3u8
锦州交通广播,https://srs.beijihainews.com.cn/video/jtgb/index.m3u8
锦州经济广播,https://srs.beijihainews.com.cn/video/jjgb/index.m3u8
锦州新闻广播,https://srs.beijihainews.com.cn/video/FM927/index.m3u8
晋江综合广播,https://live.ijjnews.com/jjrd/sd/live.m3u8
泾县新闻综合广播,https://apisave.jxnn.cn/hls/jxfm/playlist.m3u8
酒泉综合广播 FM101.5,https://play.kankanlive.com/live/1743389402991299.m3u8
克拉玛依汉语综合广播 FM92.6 AM1179,https://live-news.kelamayi.com.cn/hls/k926/index.m3u8
克拉玛依维吾尔语综合广播 FM90.7 AM882,https://live-news.kelamayi.com.cn/hls/k907/index.m3u8
克拉玛依音乐广播 FM97.1,https://live-news.kelamayi.com.cn/hls/k971/index.m3u8
兰州交通音乐广播,https://liveplus.lzr.com.cn/aac_jtyy/HD/live.m3u8
兰州生活文艺广播,https://liveplus.lzr.com.cn/aac_shwy/HD/live.m3u8
兰州综合广播,https://liveplus.lzr.com.cn/aac_zhgb/HD/live.m3u8
乐游广播,https://rscdn.ajmide.com/r_3834/nglive_3834.m3u8
雷声电台,https://rscdn.ajmide.com/r_3163/nglive_3163.m3u8
丽水交通音乐广播,https://rscdn.ajmide.com/r_2869/nglive_2869.m3u8
丽水综合广播,https://rscdn.ajmide.com/r_2868/nglive_2868.m3u8
连云港交通广播,https://livenew.lyg1.com/JTGB927/playlist.m3u8
连云港新农村广播,https://livenew.lyg1.com/FM/playlist.m3u8
连云港综合广播,https://rscdn.ajmide.com/r_2206/nglive_2206.m3u8
辽宁都市广播,https://rscdn.ajmide.com/r_1119/nglive_1119.m3u8
辽宁交通广播,https://rscdn.ajmide.com/r_1116/nglive_1116.m3u8
辽宁经典音乐广播,https://rscdn.ajmide.com/r_1115/nglive_1115.m3u8
辽宁经济广播,https://rscdn.ajmide.com/r_1117/nglive_1117.m3u8
辽宁生活广播,https://rscdn.ajmide.com/r_1638/nglive_1638.m3u8
辽宁乡村广播,https://rscdn.ajmide.com/r_1122/nglive_1122.m3u8
辽宁音乐广播,https://rscdn.ajmide.com/r_1637/nglive_1637.m3u8
辽宁之声,https://rscdn.ajmide.com/r_1118/nglive_1118.m3u8
辽宁资讯广播,https://rscdn.ajmide.com/r_1756/nglive_1756.m3u8
临夏综合广播,https://play.kankanlive.com/live/1719371517772901.m3u8
龙山综合广播龙凤之声,https://liveplay-srs.voc.com.cn/hls/broadcast/146_80a15b.m3u8
陇南综合广播,https://play.kankanlive.com/live/1709171646630903.m3u8
陇西综合广播,https://play.kankanlive.com/live/1733905755908367.m3u8
滦平综合广播,https://jwplay.hebyun.com.cn/live/FM978/1500k/tzwj_video.m3u8
麻城综合广播,https://video.yscxy.cn:8888/mctv3.m3u8?t=${Date.now()}
马鞍山交通音乐广播,https://rscdn.ajmide.com/r_2212/nglive_2212.m3u8
马鞍山生活故事广播,https://rscdn.ajmide.com/r_139/nglive_139.m3u8
马鞍山综合广播,https://rscdn.ajmide.com/r_138/nglive_138.m3u8
美食电台,https://rscdn.ajmide.com/r_3107/nglive_3107.m3u8
闵行综合广播,https://rscdn.ajmide.com/r_1614/nglive_1614.m3u8
莫扎特电台,https://rscdn.ajmide.com/r_3147/nglive_3147.m3u8
那曲综合广播,https://pili-live-hls-zdzz-tv.zzxwcm.cn/zdzz-tv/nqzhgb.m3u8
南昌综合广播,https://rscdn.ajmide.com/r_1277/nglive_1277.m3u8
南宁故事广播,https://hls.nntv.cn/nnradio/895_24.m3u8
南宁新闻综合广播 FM99.0,https://hls.nntv.cn/nnradio/990_24.m3u8,news
南宁交通广播 FM107.4,https://hls.nntv.cn/nnradio/1074_24.m3u8,traffic
内江交通广播,https://www.scnj.tv/hls_njtv/live/jtgb.m3u8
内江综合广播,https://www.scnj.tv/hls_njtv/live/zhgb.m3u8
鸟鸣电台,https://rscdn.ajmide.com/r_3165/nglive_3165.m3u8
宁德交通旅游广播,https://live.0593tv.cn/live/1x71vlpybkk5.m3u8
宁德综合广播,https://live.0593tv.cn/live/grhg5jjxnev6.m3u8
平凉交通广播,https://play.kankanlive.com/live/1694762955080949.m3u8
平凉综合广播,https://play.kankanlive.com/live/1750649719216047.m3u8
钦州音乐广播,https://stream.gxqzxw.com/aac_audio889/playlist.m3u8
钦州综合广播,https://stream.gxqzxw.com/aac_zhgb986/fm/live.m3u8
秦安综合广播,https://play.kankanlive.com/live/1679542079162924.m3u8
青岛FM96.4 CGTN Radio,https://rscdn.ajmide.com/r_49/nglive_49.m3u8
情感电台,https://rscdn.ajmide.com/r_3131/nglive_3131.m3u8
庆阳新闻综合广播,https://play.kankanlive.com/live/1712564707088949.m3u8
衢州交通音乐广播 FM97.5,https://rscdn.ajmide.com/r_1375/nglive_1375.m3u8
衢州综合广播 FM105.3,https://rscdn.ajmide.com/r_1374/nglive_1374.m3u8
三河综合广播,https://jwcdnqx.hebyun.com.cn/live/jiyunsanhe1/1500k/tzwj_video.m3u8
厦门交通旅游广播,https://rscdn.ajmide.com/r_1152/nglive_1152.m3u8
厦门音乐广播,https://rscdn.ajmide.com/r_1275/nglive_1275.m3u8
厦门综合广播,https://rscdn.ajmide.com/r_1274/nglive_1274.m3u8
上海纪实频道《文化中国》广播版,https://rscdn.ajmide.com/r_3171/nglive_3171.m3u8
上虞广播-1,https://l.cztvcloud.com/channels/lantian/SXshangyu1/720p.m3u8
上虞广播-2,https://l.cztvcloud.com/channels/lantian/SXshangyu2/720p.m3u8
上虞广播-3,https://l.cztvcloud.com/channels/lantian/SXshangyuaud/128k.m3u8
沈阳新闻综合广播,https://rscdn.ajmide.com/r_1288/nglive_1288.m3u8
嵊州综合广播 FM100.3,https://l.cztvcloud.com/channels/lantian/SXshengzhouaud/128k.m3u8
石狮综合广播,https://live-new.chinashishi.net/SSradio/sd/live.m3u8
肃宁综合广播 FM93.3,https://jwcdnqx.hebyun.com.cn/live/snrmgb01/1500k/tzwj_video.m3u8
宿州交通广播,https://rscdn.ajmide.com/r_2525/nglive_2525.m3u8
太谷综合广播,https://p2.vzan.com/slowlive/933376641866061786/live.m3u8
武威新闻综合广播 FM89.9,https://play.kankanlive.com/live/1664439917433940.m3u8
咸阳音乐广播,https://hplayer1.juyun.tv/camera/63973146.m3u8
萧山综合广播,https://l.cztvcloud.com/channels/lantian/SXxiaoshanaud1/128k.m3u8
邢台交通音乐广播,https://jwcdnqx.hebyun.com.cn/live/xtjtyygb/1500k/tzwj_video.m3u8
邢台经济生活广播,https://jwcdnqx.hebyun.com.cn/live/wkx/1500k/tzwj_video.m3u8
邢台综合广播,https://jwcdnqx.hebyun.com.cn/live/xinxingtaiRD/1500k/tzwj_video.m3u8
悬疑电台,https://rscdn.ajmide.com/r_3143/nglive_3143.m3u8
雪声电台,https://rscdn.ajmide.com/r_3162/nglive_3162.m3u8
雅安交通旅游广播,https://play.yunxya.com/audiolive/whsh.m3u8
延安交通音乐广播,https://srs.yanews.cn/audio/FM98-7/index.m3u8
延安综合广播,https://srs.yanews.cn/audio/FM107-7/index.m3u8
延边汉语新闻综合广播,https://srs.iyb983.cn/audio/FM983/index.m3u8
延边交通文艺广播,https://srs.iyb983.cn/audio/FM1059/index.m3u8
延边旅游广播,https://srs.iyb983.cn/audio/FM1046/index.m3u8
阳光悦读智听电台,https://rscdn.ajmide.com/r_3853/nglive_3853.m3u8
宜春交通音乐广播 FM87.9,https://liveds-yc.newsyc.com/fmb/sd/live.m3u8
宜春新闻综合广播 FM101.1,https://liveds-yc.newsyc.com/fmmf/sd/live.m3u8
银川都市经济广播,https://rscdn.ajmide.com/r_1284/nglive_1284.m3u8
银川交通音乐广播,https://rscdn.ajmide.com/r_1199/nglive_1199.m3u8
银川综合广播,https://rscdn.ajmide.com/r_1286/nglive_1286.m3u8
永昌综合广播FM106.2,https://play.kankanlive.com/live/1770863457995110.m3u8
永宁电台 银川经典音乐广播,https://rscdn.ajmide.com/r_2023/nglive_2023.m3u8
榆林交通文艺广播,https://hplayer1.juyun.tv/camera/115978148.m3u8
榆林生活资讯广播,https://hplayer1.juyun.tv/camera/115986128.m3u8
榆林综合广播,https://hplayer1.juyun.tv/camera/115987102.m3u8
雨声电台,https://rscdn.ajmide.com/r_3140/nglive_3140.m3u8
玉山新闻综合广播,https://play-a2.quklive.com/live/1744269984309138.m3u8
沅江综合广播,https://liveplay-srs.voc.com.cn/hls/broadcast/163_a8d90e.m3u8
云南国际广播 Yunnan International Radio,https://gbw.ynradio.cn/radio/gjgb.stream/playlist.m3u8
云南交通之声,https://gbw.ynradio.cn/radio/jtgb.stream/playlist.m3u8
云南经济广播,https://gbw.ynradio.cn/radio/jjgb.stream/playlist.m3u8
云南新闻广播,https://gbw.ynradio.cn/radio/xwgb.stream/playlist.m3u8
云南音乐广播,https://gbw.ynradio.cn/radio/yygb.stream/playlist.m3u8
运城文艺广播（官网直播）,https://live.0359tv.com/lsdream/p3e1Pzg/live.m3u8
运城综合广播（官网直播）,https://live.0359tv.com/lsdream/4TTDb6q/live.m3u8
张家口城市生活广播,https://rscdn.ajmide.com/r_1806/nglive_1806.m3u8
张家口旅游广播,https://rscdn.ajmide.com/r_1827/nglive_1827.m3u8
张家口综合广播,https://rscdn.ajmide.com/r_2921/nglive_2921.m3u8
张家口综艺广播,https://rscdn.ajmide.com/r_1816/nglive_1816.m3u8
长三角公共卫生网络电台,https://rscdn.ajmide.com/r_3142/nglive_3142.m3u8
镇江文艺广播,https://zjtv-wshls.homecdn.com/live/64524.m3u8
镇江综合广播,https://zjtv-wshls.homecdn.com/live/64522.m3u8
庄浪综合广播,https://play.kankanlive.com/live/1687654064712990.m3u8
资阳综合广播,https://zbzy.zyrb.com.cn/sclivedt/zydt.m3u8
BRTV北京城市广播,https://brtv-radiolive.rbc.cn/alive/fm1073.m3u8
BRTV北京交通广播,https://brtv-radiolive.rbc.cn/alive/fm1039.m3u8
BRTV北京文艺广播,https://brtv-radiolive.rbc.cn/alive/fm876.m3u8
BRTV北京新闻广播,https://brtv-radiolive.rbc.cn/alive/fm945.m3u8
BRTV北京音乐广播,https://brtv-radiolive.rbc.cn/alive/fm974.m3u8
BRTV京津冀之声,https://brtv-radiolive.rbc.cn/alive/fm1006.m3u8
PlayFM 89.7,https://lzlive.vojs.cn/jAmO6Ng/92/live.m3u8
Shenzhen Music Radio 深圳飞扬971,https://satellitepull.cnr.cn/live/wxszfy971/playlist.m3u8
呼伦贝尔汉语广播,https://satellitepull.cnr.cn/live/wx32nmghlbehygb/playlist.m3u8,
锡林郭勒汉语广播,https://satellitepull.cnr.cn/live/wx32nmgxlglhygb/playlist.m3u8,
第一财经广播,https://a1live.livecdn.yicai.com/live/yicai_radio.m3u8,economy
中国交通广播甘肃,https://rscdn.ajmide.com/r_2865/nglive_2865.m3u8,traffic
中国交通广播河北,https://rscdn.ajmide.com/r_1968/nglive_1968.m3u8,traffic
中国交通广播长三角,https://rscdn.ajmide.com/r_2919/nglive_2919.m3u8,traffic
安徽综合广播,https://satellitepull.cnr.cn/live/wxahxxgb/playlist.m3u8,news
安徽经济广播,https://satellitepull.cnr.cn/live/wxahjjgb/playlist.m3u8,economy
安徽音乐广播,https://satellitepull.cnr.cn/live/wxahyygb/playlist.m3u8,music
安徽戏曲广播,https://satellitepull.cnr.cn/live/wxahxqgb/playlist.m3u8,culture
安徽生活广播,https://satellitepull.cnr.cn/live/wxahshgb/playlist.m3u8,life
安徽旅游广播,https://satellitepull.cnr.cn/live/wxahlygb/playlist.m3u8,life
安徽农村广播,https://satellitepull.cnr.cn/live/wxahncgb/playlist.m3u8,countryside
安徽老年广播,https://satellitepull.cnr.cn/live/wxahxspsgb/playlist.m3u8,life
贵州综合广播,https://satellitepull.cnr.cn/live/wx32gzwxwzhgb/playlist.m3u8,news
贵州故事广播,https://satellitepull.cnr.cn/live/wx32gzgsgb/playlist.m3u8,story
新疆汉语新闻广播,https://satellitepull.cnr.cn/live/wxxjxwgb/playlist.m3u8,news
新疆汉语综合广播,https://satellitepull.cnr.cn/live/wxxjlsgb/playlist.m3u8,news
西藏汉语广播,https://satellitepull.cnr.cn/live/wxxzhygb/playlist.m3u8,news
西藏交通文旅广播,https://satellitepull.cnr.cn/live/wxxzdsshgb/playlist.m3u8,traffic
青海新闻综合广播,https://satellitepull.cnr.cn/live/wx32qhwxzhgb/playlist.m3u8,news
宁夏新闻广播,https://satellitepull.cnr.cn/live/wxnxxwgb/playlist.m3u8,news
浙江之声,https://satellitepull.cnr.cn/live/wxzjzs/playlist.m3u8,news
湖北之声,https://satellitepull.cnr.cn/live/wx32hubzsgb/playlist.m3u8,news
湖南卫视伴音,https://satellitepull.cnr.cn/live/wx32hunws/playlist.m3u8
北京新闻广播,https://satellitepull.cnr.cn/live/wxbjxwgb/playlist.m3u8,news
天津卫视伴音,https://satellitepull.cnr.cn/live/wxtjws/playlist.m3u8
河北新闻广播,https://satellitepull.cnr.cn/live/wxhebxwgb/playlist.m3u8,news
内蒙古交通广播,https://satellitepull.cnr.cn/live/wx32nmgjtgb/playlist.m3u8,traffic
内蒙古音乐广播,https://satellitepull.cnr.cn/live/wx32nmgyygb/playlist.m3u8,music
辽宁文艺广播,https://satellitepull.cnr.cn/live/wxlnwygb/playlist.m3u8,culture
辽宁综合广播,https://satellitepull.cnr.cn/live/wxlnzhgb/playlist.m3u8,news
吉林经济广播,https://satellitepull.cnr.cn/live/wxjljjgb/playlist.m3u8,economy
黑龙江交通广播,https://satellitepull.cnr.cn/live/wx32hljjtgb/playlist.m3u8,traffic
黑龙江新闻广播,https://satellitepull.cnr.cn/live/wx32hljxwgb/playlist.m3u8,news
黑龙江音乐广播,https://satellitepull.cnr.cn/live/wx32hljyygb/playlist.m3u8,music
江苏故事广播,https://satellitepull.cnr.cn/live/wx32jsgsgb/playlist.m3u8,story
江苏交通广播,https://satellitepull.cnr.cn/live/wx32jsjtgb/playlist.m3u8,traffic
江苏卫视伴音,https://satellitepull.cnr.cn/live/wx32jsws/playlist.m3u8
江苏文艺广播,https://satellitepull.cnr.cn/live/wx32jswygb/playlist.m3u8,culture
江苏音乐广播,https://satellitepull.cnr.cn/live/wx32jsyygb/playlist.m3u8,music
浙江交通广播,https://satellitepull.cnr.cn/live/wxzjjtgb/playlist.m3u8,traffic
浙江经济广播,https://satellitepull.cnr.cn/live/wxzjjjgb/playlist.m3u8,economy
浙江卫视伴音,https://satellitepull.cnr.cn/live/wxzjws/playlist.m3u8
苍南广播,https://l.cztvcloud.com/channels/lantian/SXcangnanaud/128k.m3u8
岱山广播,https://l.cztvcloud.com/channels/lantian/SXdaishanaud1/128k.m3u8
洞头广播,https://l.cztvcloud.com/channels/lantian/SXdongtouaud/128k.m3u8
海盐广播,https://l.cztvcloud.com/channels/lantian/SXhaiyanaud1/128k.m3u8
缙云广播,https://l.cztvcloud.com/channels/lantian/SXjinyunaud/128k.m3u8
开化广播,https://l.cztvcloud.com/channels/lantian/SXkaihuaaud/128k.m3u8
兰溪广播,https://l.cztvcloud.com/channels/lantian/SXlanxiaud/128k.m3u8
龙泉广播,https://l.cztvcloud.com/channels/lantian/SXlongquanaud/128k.m3u8
龙游广播,https://l.cztvcloud.com/channels/lantian/SXlongyouaud/128k.m3u8
平湖广播,https://l.cztvcloud.com/channels/lantian/SXpinghuaud1/128k.m3u8
普陀广播,https://l.cztvcloud.com/channels/lantian/SXputuoaud/128k.m3u8
庆元广播,https://l.cztvcloud.com/channels/lantian/SXqingyuanaud/128k.m3u8
嵊泗广播,https://l.cztvcloud.com/channels/lantian/SXshengsiaud/128k.m3u8
松阳广播,https://l.cztvcloud.com/channels/lantian/SXsongyangaud/128k.m3u8
遂昌广播,https://l.cztvcloud.com/channels/lantian/SXsuichangaud/128k.m3u8
泰顺广播,https://l.cztvcloud.com/channels/lantian/SXtaishunaud1/128k.m3u8
文成广播,https://l.cztvcloud.com/channels/lantian/SXwenchengaud/128k.m3u8
温岭广播,https://l.cztvcloud.com/channels/lantian/SXwenlingaud/128k.m3u8
武义广播,https://l.cztvcloud.com/channels/lantian/SXwuyiaud/128k.m3u8
象山广播,https://l.cztvcloud.com/channels/lantian/SXxiangshanaud/128k.m3u8
新昌广播,https://l.cztvcloud.com/channels/lantian/SXxinchangaud/128k.m3u8
永嘉广播,https://l.cztvcloud.com/channels/lantian/SXyongjiaaud/128k.m3u8
余杭广播,https://l.cztvcloud.com/channels/lantian/SXyuhangaud/128k.m3u8
余姚广播,https://l.cztvcloud.com/channels/lantian/SXyuyaoaud/128k.m3u8
云和广播,https://l.cztvcloud.com/channels/lantian/SXyunheaud/128k.m3u8
诸暨广播,https://l.cztvcloud.com/channels/lantian/SXzhujiaud/128k.m3u8
衢江广播,https://l.cztvcloud.com/channels/lantian/SXqujiangaud/128k.m3u8
青田广播,https://l.cztvcloud.com/channels/lantian/SXqingtianaud/128k.m3u8
福建卫视伴音,https://satellitepull.cnr.cn/live/wx32fjws/playlist.m3u8
福建新闻广播,https://satellitepull.cnr.cn/live/wx32fjxwgb/playlist.m3u8,news
福州新闻广播 FM94.4,http://live.zohi.tv/audio/s10001-FM944/index.m3u8,news
福州交通广播 FM87.6,http://live.zohi.tv/audio/s10001-FM876/index.m3u8,traffic
福州左海之声 FM90.1,http://live.zohi.tv/audio/s10001-FM901/index.m3u8
山东交通广播,https://satellitepull.cnr.cn/live/wxsdjtgb/playlist.m3u8,traffic
山东经济广播,https://satellitepull.cnr.cn/live/wxsdjjgb/playlist.m3u8,economy
山东音乐广播,https://satellitepull.cnr.cn/live/wxsdyygb/playlist.m3u8,music
湖北经济广播,https://satellitepull.cnr.cn/live/wx32hubjjgb/playlist.m3u8,economy
湖北音乐广播,https://satellitepull.cnr.cn/live/wx32hubyygb/playlist.m3u8,music
湖南交通广播,https://satellitepull.cnr.cn/live/wx32hunjtgb/playlist.m3u8,traffic
湖南经济广播,https://satellitepull.cnr.cn/live/wx32hunjjgb/playlist.m3u8,economy
湖南新闻广播,https://satellitepull.cnr.cn/live/wx32hunxwgb/playlist.m3u8,news
湖南音乐广播,https://satellitepull.cnr.cn/live/wx32hunyygb/playlist.m3u8,music
广东故事广播,https://satellitepull.cnr.cn/live/wxgdgsgb/playlist.m3u8,story
广东新闻广播,https://satellitepull.cnr.cn/live/wxgdxwgb/playlist.m3u8,news
海南交通广播,https://satellitepull.cnr.cn/live/wxhainjtgb/playlist.m3u8,traffic
海南生活广播,https://satellitepull.cnr.cn/live/wx32hainshgb/playlist.m3u8,life
海南新闻广播,https://satellitepull.cnr.cn/live/wxhainxwgb/playlist.m3u8,news
海南音乐广播,https://satellitepull.cnr.cn/live/wxhainyygb/playlist.m3u8,music
重庆经济广播,https://satellitepull.cnr.cn/live/wxcqjjgb/playlist.m3u8,economy
重庆文艺广播,https://satellitepull.cnr.cn/live/wxcqwygb/playlist.m3u8,culture
重庆新闻广播,https://satellitepull.cnr.cn/live/wxcqxwgb/playlist.m3u8,news
重庆音乐广播,https://satellitepull.cnr.cn/live/wxcqyygb/playlist.m3u8,music
四川交通广播,https://satellitepull.cnr.cn/live/wxscjtgb/playlist.m3u8,traffic
四川综合广播,https://satellitepull.cnr.cn/live/wxsczhgb/playlist.m3u8,news
贵州经济广播,https://satellitepull.cnr.cn/live/wx32gzjjgb/playlist.m3u8,economy
贵州旅游广播,https://satellitepull.cnr.cn/live/wx32gzlygb/playlist.m3u8,life
贵州音乐广播,https://satellitepull.cnr.cn/live/wx32gzyygb/playlist.m3u8,music
云南交通广播,https://satellitepull.cnr.cn/live/wxynjtgb/playlist.m3u8,traffic
青海经济广播,https://satellitepull.cnr.cn/live/wx32qhjjgb/playlist.m3u8,economy
宁夏音乐广播,https://satellitepull.cnr.cn/live/wxnxyygb/playlist.m3u8,music
新疆交通广播,https://satellitepull.cnr.cn/live/wxxjjtgb/playlist.m3u8,traffic
湖南金鹰955,https://rscdn.ajmide.com/r_1700/nglive_1700.m3u8,music
江苏新闻广播,https://lzlive.vojs.cn/5Fo8mMX/92/live.m3u8,news
江苏金陵之声,https://lzlive.vojs.cn/Hd2hIgM/92/live.m3u8
江苏财经广播 FM90.9,https://lzlive.vojs.cn/caijing/92/live.m3u8,economy
江苏健康广播,https://lzlive.vojs.cn/EWpb5Ov/92/live.m3u8,life
南京新闻广播 FM106.9,http://hls.njgb.com/live_hls/1/playlist.m3u8,news
南京经济广播 FM98.1,http://hls.njgb.com/live_hls/6/playlist.m3u8,economy
南京交通广播 FM102.4,http://hls.njgb.com/live_hls/2/playlist.m3u8,traffic
南京音乐广播 FM105.8,http://hls.njgb.com/live_hls/4/playlist.m3u8,music
南京体育广播 FM104.3,http://hls.njgb.com/live_hls/3/playlist.m3u8
南京活力广播 FM101.7,http://hls.njgb.com/live_hls/7/playlist.m3u8,music
徐州新闻广播 FM93,http://stream3.huaihai.tv/aac_gbfm93/playlist.m3u8,news
徐州交通广播 FM103.3,http://stream3.huaihai.tv/aac_gbfm103/playlist.m3u8,traffic
徐州经济生活广播 FM91.6,http://stream3.huaihai.tv/aac_gbFM916/playlist.m3u8,economy
徐州电台 FM105,http://stream3.huaihai.tv/aac_gbfm105/playlist.m3u8
山东生活广播,https://audiolive302.iqilu.com/sdradioShenghuo/sdradio04/playlist.m3u8,life
之江记录,https://ali-m-l.cztv.com/channels/lantian/channel012/1080p.m3u8,culture
BTV文艺伴音,https://wstvcpudali.v.myalicdn.com/wstvcpud/udrmbtv2_1/index.m3u8?adapt=0&BR=audio,culture
BTV科教伴音,https://wstvcpudali.v.myalicdn.com/wstvcpud/udrmbtv3_1/index.m3u8?adapt=0&BR=audio,education
BTV财经伴音,https://wstvcpudali.v.myalicdn.com/wstvcpud/udrmbtv5_1/index.m3u8?adapt=0&BR=audio,economy
BTV生活伴音,https://wstvcpudali.v.myalicdn.com/wstvcpud/udrmbtv7_1/index.m3u8?adapt=0&BR=audio,life
BTV新闻伴音,https://wstvcpudali.v.myalicdn.com/wstvcpud/udrmbtv9_1/index.m3u8?adapt=0&BR=audio,news
CETV-1伴音,https://piccpndali.v.myalicdn.com/audio/cetv1_2.m3u8,education
CETV-2伴音,https://piccpndali.v.myalicdn.com/audio/cetv2_2.m3u8,education
CETV-3伴音,https://piccpndali.v.myalicdn.com/audio/cetv3_2.m3u8,education
CETV-4伴音,https://piccpndali.v.myalicdn.com/audio/cetv4_2.m3u8,education
50首经典古典音乐,https://lhttp-hw.qtfm.cn/live/5022308/64k.mp3
阿基米德-健康电台,https://lhttp-hw.qtfm.cn/live/20500232/64k.mp3
阿克苏市融媒体中心综合广播,https://lhttp-hw.qtfm.cn/live/20500041/64k.mp3
阿拉善汉语综合广播,https://lhttp-hw.qtfm.cn/live/5022521/64k.mp3
安徽小说评书广播,https://lhttp.qtfm.cn/live/1951/64k.mp3
安康交通旅游音乐广播,https://lhttp-hw.qtfm.cn/live/5021862/64k.mp3
安康综合广播,https://lhttp.qingting.fm/live/5021861/64k.mp3
安庆交通音乐广播,https://lhttp.qingting.fm/live/1966/64k.mp3
安顺综合广播,https://lhttp.qingting.fm/live/5022203/64k.mp3
安溪FM946茶频率,https://lhttp.qtfm.cn/live/5022135/64k.mp3
安阳县Top Radio 88.1,https://lhttp-hw.qtfm.cn/live/20209339/64k.mp3
巴南综合广播,https://lhttp.qtfm.cn/live/5022385/64k.mp3
巴彦淖尔交通广播,https://lhttp.qtfm.cn/live/1895/64k.mp3
巴音郭楞汉语综合广播,https://lhttp-hw.qtfm.cn/live/5022108/64k.mp3
巴中综合广播,https://lhttp.qtfm.cn/live/20210239/64k.mp3
白山交通广播,https://lhttp.qtfm.cn/live/5083/64k.mp3
蚌埠交通文艺广播 FM98.4,https://lhttp-hw.qtfm.cn/live/4577/64k.mp3
蚌埠综合广播 FM107.9 AM765,https://lhttp-hw.qtfm.cn/live/20154/64k.mp3
包头蒙语广播,https://lhttp.qingting.fm/live/1891/64k.mp3
包头综合广播,https://lhttp.qingting.fm/live/1889/64k.mp3
宝鸡交通旅游广播,https://lhttp-hw.qtfm.cn/live/15318128/64k.mp3
宝鸡综合广播,https://lhttp-hw.qtfm.cn/live/15318125/64k.mp3
宝应人民广播电台,https://lhttp.qingting.fm/live/5022457/64k.mp3
FM104.8 保定民生广播,https://lhttp.qtfm.cn/live/20168/64k.mp3
保定新闻频道,https://lhttp.qtfm.cn/live/5022440/64k.mp3
保山综合广播,https://lhttp-hw.qtfm.cn/live/5022446/64k.mp3
北碚综合广播·重庆嘉陵之声FM88.7,https://lhttp-hw.qtfm.cn/live/20211692/64k.mp3
北海广播电视台新闻综合广播,https://lhttp.qtfm.cn/live/20861/64k.mp3
北仑电台,https://lhttp.qingting.fm/live/1153/64k.mp3
毕节交通音乐广播,https://lhttp-hw.qtfm.cn/live/5022712/64k.mp3
滨城广播电视台,https://lhttp.qtfm.cn/live/20500168/64k.mp3
滨州交通音乐广播,https://lhttp-hw.qtfm.cn/live/20519/64k.mp3
滨州文艺广播,https://lhttp-hw.qtfm.cn/live/21341/64k.mp3
滨州综合广播,https://lhttp-hw.qtfm.cn/live/5021395/64k.mp3
兵团八师石河子新闻综合广播,https://lhttp-hw.qtfm.cn/live/20500118/64k.mp3
兵团二师铁门关综合广播,https://lhttp-hw.qtfm.cn/live/20211703/64k.mp3
兵团七师胡杨河新闻综合广播,https://lhttp-hw.qtfm.cn/live/20500095/64k.mp3
兵团之声,https://lhttp.qtfm.cn/live/5022410/64k.mp3
沧州音乐广播FM103.6,https://lhttp.qingting.fm/live/5021902/64k.mp3
沧州新闻广播,https://lhttp-hw.qtfm.cn/live/5021901/64k.mp3
苍溪人民广播电台,https://lhttp-hw.qtfm.cn/live/20500228/64k.mp3
察布查尔人民广播电台,https://lhttp.qingting.fm/live/5022610/64k.mp3
新疆昌吉 FM103.3综合广播,https://lhttp.qtfm.cn/live/20440/64k.mp3
常德交通广播,https://lhttp.qingting.fm/live/15318209/64k.mp3
常德综合广播,https://lhttp.qingting.fm/live/15318208/64k.mp3
常熟市融媒体中心综合广播,https://lhttp-hw.qtfm.cn/live/2791/64k.mp3
常州交通广播,https://lhttp.qtfm.cn/live/2796/64k.mp3
常州经济广播,https://lhttp.qtfm.cn/live/2794/64k.mp3
常州新闻综合广播,https://lhttp.qtfm.cn/live/2798/64k.mp3
常州音乐广播,https://lhttp-hw.qtfm.cn/live/2799/64k.mp3
朝阳交通广播,https://lhttp.qtfm.cn/live/20719/64k.mp3
朝阳县人民广播电台,https://lhttp.qingting.fm/live/20212211/64k.mp3
朝阳综合广播,https://lhttp.qtfm.cn/live/20715/64k.mp3
潮州交通音乐广播,https://lhttp.qingting.fm/live/4594/64k.mp3
潮州戏曲广播,https://lhttp.qingting.fm/live/4595/64k.mp3
潮州综合广播,https://lhttp.qingting.fm/live/4596/64k.mp3
郴州交通广播,https://lhttp.qingting.fm/live/20867/64k.mp3
郴州综合广播,https://lhttp.qingting.fm/live/20489/64k.mp3
成都交通文艺广播,https://lhttp-hw.qtfm.cn/live/4891/64k.mp3
成都经济广播,https://lhttp-hw.qtfm.cn/live/1121/64k.mp3
成武综合广播,https://lhttp-hw.qtfm.cn/live/20211637/64k.mp3
城阳综合广播 青岛广播爱车940,https://lhttp-hw.qtfm.cn/live/5022537/64k.mp3
赤峰农村牧区广播,https://lhttp-hw.qtfm.cn/live/1898/64k.mp3
赤峰综合广播,https://lhttp-hw.qtfm.cn/live/1896/64k.mp3
重庆都市广播,https://lhttp.qtfm.cn/live/1502/64k.mp3
崇礼综合广播,https://lhttp-hw.qtfm.cn/live/20500100/64k.mp3
崇州人民广播电台,https://lhttp.qingting.fm/live/20500066/64k.mp3
滁州南谯之声 经典983电台,https://lhttp-hw.qtfm.cn/live/20211575/64k.mp3
楚雄综合广播,https://lhttp-hw.qtfm.cn/live/4030/64k.mp3
慈溪人民广播电台,https://lhttp.qingting.fm/live/5021401/64k.mp3
磁县融媒综合广播,https://lhttp-hw.qtfm.cn/live/20500116/64k.mp3
达州综合广播,https://lhttp.qtfm.cn/live/5022394/64k.mp3
大丰人民广播电台,https://lhttp.qingting.fm/live/20211708/64k.mp3
大理市电台苍洱调频,https://lhttp-hw.qtfm.cn/live/1940/64k.mp3
大理综合广播,https://lhttp-hw.qtfm.cn/live/20207747/64k.mp3
大连交通广播,https://lhttp-hw.qtfm.cn/live/3997/64k.mp3
大连少儿广播,https://lhttp.qtfm.cn/live/1084/64k.mp3
大连新闻综合广播,https://lhttp-hw.qtfm.cn/live/1089/64k.mp3
大庆交通广播,https://lhttp.qtfm.cn/live/20500061/64k.mp3
大庆音乐广播,https://lhttp.qtfm.cn/live/20500212/64k.mp3
大同交通广播,https://lhttp.qingting.fm/live/5022396/64k.mp3
大同新闻综合广播,https://lhttp.qingting.fm/live/20211690/64k.mp3
大兴安岭综合广播,https://lhttp-hw.qtfm.cn/live/20500057/64k.mp3
大兴区人民广播电台,https://lhttp.qingting.fm/live/5021739/64k.mp3
丹阳市融媒体中心综合广播 FM97.9 丹阳之声,https://lhttp-hw.qtfm.cn/live/20207749/64k.mp3
德宏交通旅游广播,https://lhttp.qingting.fm/live/5022548/64k.mp3
德宏综合广播,https://lhttp.qingting.fm/live/5021849/64k.mp3
德阳经济生活广播,https://lhttp-hw.qtfm.cn/live/5022110/64k.mp3
德阳综合广播,https://lhttp-hw.qtfm.cn/live/4987/64k.mp3
邓州综合广播,https://lhttp.qtfm.cn/live/20500198/64k.mp3
第三师图木舒克市人民广播电台,https://lhttp.qtfm.cn/live/20500135/64k.mp3
第一师阿拉尔人民广播电台新闻综合广播,https://lhttp-hw.qtfm.cn/live/20500209/64k.mp3
鼎城人民广播电台,https://lhttp.qingting.fm/live/5021860/64k.mp3
定陶人民广播电台,https://lhttp.qingting.fm/live/20211680/64k.mp3
定州融媒体中心综合广播,https://lhttp-hw.qtfm.cn/live/20211638/64k.mp3
东港新东港广播,https://lhttp-hw.qtfm.cn/live/5022186/64k.mp3
东海综合广播,https://lhttp-hw.qtfm.cn/live/20500220/64k.mp3
东阳城市广播,https://lhttp.qtfm.cn/live/21181/64k.mp3
东营交通音乐广播,https://lhttp.qingting.fm/live/20142/64k.mp3
东营生活广播,https://lhttp.qingting.fm/live/20211580/64k.mp3
东营综合广播,https://lhttp.qingting.fm/live/20144/64k.mp3
动感调频FM94.3 沙湾人民广播电台综合广播,https://lhttp-hw.qtfm.cn/live/20500064/64k.mp3
动听913（宣化区融媒体中心综合广播）,https://lhttp-hw.qtfm.cn/live/15318538/64k.mp3
动听音乐台,https://lhttp-hw.qtfm.cn/live/5022107/64k.mp3
怀旧金曲广播,https://lhttp.qtfm.cn/live/20207773/64k.mp3
斗门人民广播电台,https://lhttp.qingting.fm/live/15318432/64k.mp3
鄂州综合广播,https://lhttp.qingting.fm/live/21025/64k.mp3
恩平人民广播电台,https://lhttp.qingting.fm/live/20701/64k.mp3
恩施综合广播,https://lhttp.qingting.fm/live/5022718/64k.mp3
肥乡广播电视台音乐广播,https://lhttp-hw.qtfm.cn/live/20500104/64k.mp3
佛冈电台,https://lhttp-hw.qtfm.cn/live/15318379/64k.mp3
福建987私家车广播,https://lhttp.qtfm.cn/live/1736/64k.mp3
福建海峡之声,https://lhttp-hw.qtfm.cn/live/1744/64k.mp3
福建交通广播,https://lhttp.qtfm.cn/live/1733/64k.mp3
福建经济广播,https://lhttp.qtfm.cn/live/1732/64k.mp3
抚州交通音乐广播,https://lhttp-hw.qtfm.cn/live/20500015/64k.mp3
抚州新闻综合广播,https://lhttp-hw.qtfm.cn/live/20500226/64k.mp3
阜阳交通广播,https://lhttp.qtfm.cn/live/1971/64k.mp3
阜阳经济广播,https://lhttp.qtfm.cn/live/5022571/64k.mp3
阜阳综合广播,https://lhttp.qtfm.cn/live/1970/64k.mp3
富顺综合广播,https://lhttp-hw.qtfm.cn/live/5022355/64k.mp3
赣榆综合广播,https://lhttp-hw.qtfm.cn/live/20500216/64k.mp3
赣州交通音乐广播,https://lhttp.qingting.fm/live/4942/64k.mp3
赣州综合广播（2）,https://lhttp.qingting.fm/live/20266/64k.mp3
高密广播电视台,https://lhttp.qtfm.cn/live/20212417/64k.mp3
高阳县怀旧金曲964,https://lhttp.qingting.fm/live/5021555/64k.mp3
巩义综合广播,https://lhttp.qingting.fm/live/5022551/64k.mp3
固安县融媒体中心综合广播 FM107.9,https://lhttp-hw.qtfm.cn/live/20500225/64k.mp3
固安综合广播 1079音乐有话说,https://lhttp-hw.qtfm.cn/live/20211619/64k.mp3
固镇人民广播电台,https://lhttp-hw.qtfm.cn/live/20500125/64k.mp3
故城县经典音乐FM90.5,https://lhttp.qingting.fm/live/20212269/64k.mp3
光山人民广播电台,https://lhttp.qingting.fm/live/20500029/64k.mp3
广东城市之声,https://lhttp.qtfm.cn/live/469/64k.mp3
广东股市广播,https://lhttp.qtfm.cn/live/4847/64k.mp3
广东交通之声,https://lhttp.qtfm.cn/live/1262/64k.mp3
广东南粤之声,https://lhttp.qtfm.cn/live/470/64k.mp3
广东文体广播,https://lhttp.qtfm.cn/live/471/64k.mp3
广汉人民广播电台,https://lhttp.qingting.fm/live/20212405/64k.mp3
广饶广播电视台,https://lhttp-hw.qtfm.cn/live/20500036/64k.mp3
广西综合广播 新闻910,https://lhttp-hw.qtfm.cn/live/1753/64k.mp3
广州经济交通广播,https://lhttp.qingting.fm/live/4955/64k.mp3
广州汽车音乐电台金曲音乐广播,https://lhttp.qingting.fm/live/20192/64k.mp3
广州市番禺区广播电台,https://lhttp.qtfm.cn/live/20212427/64k.mp3
广州新闻资讯广播台,https://lhttp.qingting.fm/live/4848/64k.mp3
贵州交通广播,https://lhttp.qingting.fm/live/20057/64k.mp3
桂林新闻综合广播,https://lhttp.qingting.fm/live/1759/64k.mp3
桂林旅游音乐广播,https://lhttp-hw.qtfm.cn/live/1760/64k.mp3
桂林综合广播,https://lhttp-hw.qtfm.cn/live/1759/64k.mp3
哈尔滨冰城融媒体电台,https://lhttp-hw.qtfm.cn/live/20212259/64k.mp3
哈尔滨古典音乐广播,https://lhttp.qingting.fm/live/5022338/64k.mp3
海城新闻综合广播,https://lhttp.qingting.fm/live/15318107/64k.mp3
海口交通广播,https://lhttp.qingting.fm/live/5022079/64k.mp3
海门新闻综合广播,https://lhttp-hw.qtfm.cn/live/5022640/64k.mp3
海南旅游广播,https://lhttp.qtfm.cn/live/1862/64k.mp3
海南民生广播,https://lhttp.qingting.fm/live/21243/64k.mp3
海宁大潮之声🌊,https://lhttp.qtfm.cn/live/5022556/64k.mp3
海上财经,https://lhttp.qtfm.cn/live/20500170/64k.mp3
邯郸都市生活广播,https://lhttp.qtfm.cn/live/3951/64k.mp3
邯郸交通广播,https://lhttp.qtfm.cn/live/3950/64k.mp3
邯郸音乐广播,https://lhttp.qtfm.cn/live/4601/64k.mp3
寒亭人民广播电台,https://lhttp.qingting.fm/live/4865/64k.mp3
杭州城市资讯广播 FM90.7杭州潮流音乐电台,https://lhttp-hw.qtfm.cn/live/15318146/64k.mp3
杭州华语之声网络广播,https://lhttp.qtfm.cn/live/20505/64k.mp3
杭州市广播电视台西湖之声,https://lhttp.qtfm.cn/live/1163/64k.mp3
合肥故事广播,https://lhttp.qingting.fm/live/1961/64k.mp3
合肥交通信息广播,https://lhttp-hw.qtfm.cn/live/1960/64k.mp3
合肥文艺广播,https://lhttp-hw.qtfm.cn/live/1975/64k.mp3
河间综合广播,https://lhttp.qtfm.cn/live/15318503/64k.mp3
河南少儿广播,https://lhttp.qtfm.cn/live/20500038/64k.mp3
河南星河音乐广播,https://lhttp.qingting.fm/live/20210755/64k.mp3
贺州综合广播,https://lhttp.qtfm.cn/live/5043/64k.mp3
鹤壁交通广播,https://lhttp-hw.qtfm.cn/live/5022089/64k.mp3
鹤壁综合广播,https://lhttp.qtfm.cn/live/5022055/64k.mp3
黑山县广播电视台广播节目,https://lhttp.qtfm.cn/live/20500119/64k.mp3
衡水交通评书广播,https://lhttp.qtfm.cn/live/5021940/64k.mp3
衡水文艺广播,https://lhttp.qtfm.cn/live/5021857/64k.mp3
衡水综合广播,https://lhttp.qtfm.cn/live/5022040/64k.mp3
衡阳交通经济广播,https://lhttp.qtfm.cn/live/15318385/64k.mp3
红调频·九江综合广播,https://lhttp.qingting.fm/live/5022729/64k.mp3
红河综合广播,https://lhttp-hw.qtfm.cn/live/4033/64k.mp3
呼和浩特交通广播,https://lhttp-hw.qtfm.cn/live/5021545/64k.mp3
呼图壁县5G智慧电台,https://lhttp.qtfm.cn/live/20500188/64k.mp3
湖北经典音乐广播,https://lhttp.qtfm.cn/live/1296/64k.mp3
湖北之声（调频版）（2）,https://lhttp.qingting.fm/live/1303/64k.mp3
湖南音乐之声广播 芒果音乐台,https://lhttp-hw.qtfm.cn/live/4979/64k.mp3
湖州交通文艺广播,https://lhttp.qtfm.cn/live/2811/64k.mp3
湖州经济广播,https://lhttp.qtfm.cn/live/2812/64k.mp3
湖州综合广播,https://lhttp.qingting.fm/live/2810/64k.mp3
花都人民广播电台,https://lhttp.qingting.fm/live/1263/64k.mp3
化州融媒体中心综合广播,https://lhttp-hw.qtfm.cn/live/15318689/64k.mp3
怀化交通文艺广播,https://lhttp-hw.qtfm.cn/live/5022070/64k.mp3
怀化综合广播,https://lhttp-hw.qtfm.cn/live/5022069/64k.mp3
怀集音乐之声,https://lhttp.qingting.fm/live/4804/64k.mp3
怀来人民广播电台,https://lhttp.qingting.fm/live/5022643/64k.mp3
怀远人民广播电台 FM95.1,https://lhttp-hw.qtfm.cn/live/5021993/64k.mp3
淮安交通文艺,https://lhttp.qtfm.cn/live/4586/64k.mp3
淮安经济广播,https://lhttp.qtfm.cn/live/4587/64k.mp3
淮安农村广播,https://lhttp.qingting.fm/live/4588/64k.mp3
淮安区综合广播 淮安经典992,https://lhttp-hw.qtfm.cn/live/15318398/64k.mp3
淮安综合广播,https://lhttp.qtfm.cn/live/4589/64k.mp3
淮北交通广播,https://lhttp-hw.qtfm.cn/live/20211647/64k.mp3
淮阴区FM100.6淮安车生活,https://lhttp-hw.qtfm.cn/live/5021970/64k.mp3
欢乐调频107.1,https://lhttp.qingting.fm/live/15318317/64k.mp3
黄岛综合广播,https://lhttp.qingting.fm/live/20176/64k.mp3
黄冈交通音乐广播,https://lhttp.qingting.fm/live/20207776/64k.mp3
黄冈新闻综合广播,https://lhttp-hw.qtfm.cn/live/1301/64k.mp3
黄梅之声,https://lhttp-hw.qtfm.cn/live/5022280/64k.mp3
黄山旅游广播,https://lhttp-hw.qtfm.cn/live/1969/64k.mp3
黄山综合广播,https://lhttp-hw.qtfm.cn/live/1968/64k.mp3
黄石交通广播,https://lhttp.qingting.fm/live/3964/64k.mp3
黄岩电台,https://lhttp-hw.qtfm.cn/live/5022671/64k.mp3
辉县人民广播电台,https://lhttp.qingting.fm/live/20207782/64k.mp3
惠州综合广播,https://lhttp.qtfm.cn/live/5016/64k.mp3
获嘉人民广播电台,https://lhttp.qingting.fm/live/5021919/64k.mp3
鸡西交通广播,https://lhttp-hw.qtfm.cn/live/20500087/64k.mp3
鸡西综合广播,https://lhttp-hw.qtfm.cn/live/20500089/64k.mp3
吉林市音乐广播,https://lhttp.qtfm.cn/live/20211679/64k.mp3
即墨人民广播电台,https://lhttp.qingting.fm/live/20807/64k.mp3
集美广播,https://lhttp.qingting.fm/live/5022479/64k.mp3
济南都市广播,https://lhttp.qtfm.cn/live/5022333/64k.mp3
济南故事广播,https://lhttp.qtfm.cn/live/1672/64k.mp3
济南经济广播,https://lhttp.qtfm.cn/live/1668/64k.mp3
936私家车广播,https://lhttp.qingting.fm/live/1670/64k.mp3
济南新闻综合广播,https://lhttp.qtfm.cn/live/1667/64k.mp3
济南音乐广播,https://lhttp.qtfm.cn/live/1671/64k.mp3
济宁交通文艺广播,https://lhttp.qtfm.cn/live/20087/64k.mp3
济宁综合广播,https://lhttp.qingting.fm/live/4901/64k.mp3
嘉兴对农广播 FM88.2,https://lhttp-hw.qtfm.cn/live/1136/64k.mp3
嘉兴交通经济广播 FM92.2,https://lhttp-hw.qtfm.cn/live/1135/64k.mp3
嘉兴综合广播,https://lhttp.qingting.fm/live/1154/64k.mp3
嘉兴综合广播 FN104.1,https://lhttp-hw.qtfm.cn/live/1154/64k.mp3
监利电台Jianli National Radio,https://lhttp.qtfm.cn/live/15318507/64k.mp3
健康广播,https://lhttp-hw.qtfm.cn/live/20470/64k.mp3
江陵广播电视台 综合广播,https://lhttp-hw.qtfm.cn/live/20500203/64k.mp3
江门新会电台 mp3,https://lhttp-hw.qtfm.cn/live/5061/64k.mp3
江门综合广播,https://lhttp-hw.qtfm.cn/live/1282/64k.mp3
江宁人民广播电台,https://lhttp.qingting.fm/live/20500075/64k.mp3
江苏经典流行音乐广播,https://lhttp.qtfm.cn/live/4938/64k.mp3
江西故事广播,https://lhttp.qtfm.cn/live/20500092/64k.mp3
江西广播电视台文艺音乐广播,https://lhttp.qingting.fm/live/1802/64k.mp3
江西广播电视台新闻广播,https://lhttp.qingting.fm/live/1809/64k.mp3
江西旅游广播,https://lhttp.qtfm.cn/live/20133/64k.mp3
江西时尚广播,https://lhttp.qingting.fm/live/20500092/64k.mp3
江西文艺音乐广播,https://lhttp.qtfm.cn/live/1802/64k.mp3
江西信息交通广播,https://lhttp.qtfm.cn/live/1811/64k.mp3
江西综合新闻广播,https://lhttp.qtfm.cn/live/1809/64k.mp3
江夏女主播电台,https://lhttp.qingting.fm/live/5022716/64k.mp3
江夏综合广播 魅力FM1064城市生活音乐广播,https://lhttp-hw.qtfm.cn/live/5022716/64k.mp3
江油综合广播,https://lhttp-hw.qtfm.cn/live/20673/64k.mp3
焦作交通旅游广播,https://lhttp.qingting.fm/live/20805/64k.mp3
焦作新闻综合广播,https://lhttp-hw.qtfm.cn/live/5022557/64k.mp3
界首之声,https://lhttp.qtfm.cn/live/20207785/64k.mp3
金湖综合广播,https://lhttp.qingting.fm/live/15318464/64k.mp3
金山人民广播电台,https://lhttp.qingting.fm/live/4022/64k.mp3
金堂人民广播电台,https://lhttp.qingting.fm/live/20211686/64k.mp3
金乡综合广播,https://lhttp.qtfm.cn/live/20500085/64k.mp3
晋城综合广播,https://lhttp.qtfm.cn/live/1188/64k.mp3
荆门综合广播,https://lhttp-hw.qtfm.cn/live/20211577/64k.mp3
荆州广播电视台90.1汽车广播,https://lhttp.qtfm.cn/live/1312/64k.mp3
景德镇综合广播,https://lhttp.qtfm.cn/live/5022025/64k.mp3
景县综合广播,https://lhttp.qtfm.cn/live/20500192/64k.mp3
靖州综合广播,https://lhttp.qtfm.cn/live/20500011/64k.mp3
九江赣北之声广播,https://lhttp.qtfm.cn/live/5022648/64k.mp3
九江交通广播,https://lhttp.qingting.fm/live/5021918/64k.mp3
九江年代音乐台,https://lhttp.qingting.fm/live/20212210/64k.mp3
九江文化旅游广播,https://lhttp.qtfm.cn/live/20212210/64k.mp3
开封交通广播,https://lhttp.qingting.fm/live/1214/64k.mp3
开平电台 飞扬956,https://lhttp-hw.qtfm.cn/live/5037/64k.mp3
开远人民广播电台,https://lhttp.qingting.fm/live/5022383/64k.mp3
抗大之声,https://lhttp-hw.qtfm.cn/live/20500096/64k.mp3
奎屯综合广播,https://lhttp.qtfm.cn/live/20500121/64k.mp3
FM954汽车音乐广播,https://lhttp.qtfm.cn/live/1936/64k.mp3
FM105城市资讯,https://lhttp-hw.qtfm.cn/live/1937/64k.mp3
昆明综合广播,https://lhttp.qtfm.cn/live/1934/64k.mp3
昆山人民广播电台,https://lhttp-hw.qtfm.cn/live/20500128/64k.mp3
拉萨综合广播,https://lhttp-hw.qtfm.cn/live/5022138/64k.mp3
涞水县怀旧音乐广播895,https://lhttp.qtfm.cn/live/20211619/64k.mp3
涞水县流行音乐广播999正青春,https://lhttp-hw.qtfm.cn/live/20211620/64k.mp3
兰考综合广播,https://lhttp-hw.qtfm.cn/live/20500167/64k.mp3
阆中综合广播,https://lhttp-hw.qtfm.cn/live/20500020/64k.mp3
崂山921  听见好时光,https://lhttp.qingting.fm/live/20212426/64k.mp3
乐清人民广播电台,https://lhttp.qingting.fm/live/20204/64k.mp3
乐山音乐交通广播,https://lhttp.qtfm.cn/live/4864/64k.mp3
梨树北方交通之声,https://lhttp-hw.qtfm.cn/live/5022538/64k.mp3
FM928历城音乐广播,https://lhttp-hw.qtfm.cn/live/20500194/64k.mp3
利津县融媒体中心综合广播,https://lhttp-hw.qtfm.cn/live/20500138/64k.mp3
凉山州综合广播,https://lhttp.qingting.fm/live/5022143/64k.mp3
梁平融媒体中心综合广播,https://lhttp-hw.qtfm.cn/live/20211646/64k.mp3
梁山广播电视台综合广播,https://lhttp-hw.qtfm.cn/live/20500235/64k.mp3
沈阳交通广播FM98.6,https://lhttp.qingting.fm/live/1101/64k.mp3
聊城交通广播,https://lhttp.qtfm.cn/live/5022263/64k.mp3
聊城经济广播,https://lhttp.qtfm.cn/live/5022262/64k.mp3
聊城综合广播,https://lhttp.qtfm.cn/live/5022264/64k.mp3
林州人民广播电台,https://lhttp.qingting.fm/live/20211604/64k.mp3
临海人民广播电台,https://lhttp.qingting.fm/live/5022437/64k.mp3
临朐人民广播电台,https://lhttp.qingting.fm/live/20500033/64k.mp3
临沂交通旅游广播,https://lhttp.qtfm.cn/live/3993/64k.mp3
财富932私家车广播,https://lhttp.qtfm.cn/live/3994/64k.mp3
都市101经济广播,https://lhttp.qtfm.cn/live/3995/64k.mp3
临沂音乐科教广播,https://lhttp-hw.qtfm.cn/live/4017/64k.mp3
临沂综合广播,https://lhttp.qtfm.cn/live/3992/64k.mp3
凌源综合广播,https://lhttp-hw.qtfm.cn/live/15318298/64k.mp3
柳州交通广播,https://lhttp-hw.qtfm.cn/live/20571/64k.mp3
柳州综合广播,https://lhttp-hw.qtfm.cn/live/21043/64k.mp3
六盘水综合广播,https://lhttp.qingting.fm/live/20211616/64k.mp3
龙泉驿区龙泉人民广播电台,https://lhttp.qingting.fm/live/20207769/64k.mp3
龙岩综合广播,https://lhttp-hw.qtfm.cn/live/20709/64k.mp3
泸州音乐广播,https://lhttp-hw.qtfm.cn/live/5021565/64k.mp3
泸州新闻广播,https://lhttp-hw.qtfm.cn/live/5021557/64k.mp3
鹿泉区FM87.3犀牛电台,https://lhttp-hw.qtfm.cn/live/20211668/64k.mp3
吕梁交通广播,https://lhttp-hw.qtfm.cn/live/4899/64k.mp3
吕梁综合广播,https://lhttp-hw.qtfm.cn/live/4020/64k.mp3
年代965经典音乐广播,https://lhttp.qingting.fm/live/5022038/64k.mp3
洛阳交通广播,https://lhttp.qingting.fm/live/1227/64k.mp3
洛阳城市993,https://lhttp-hw.qtfm.cn/live/20211321/64k.mp3
洛阳音乐广播,https://lhttp.qingting.fm/live/1226/64k.mp3
漯河交通广播mp3,https://lhttp-hw.qtfm.cn/live/5022452/64k.mp3
漯河综合广播mp3,https://lhttp-hw.qtfm.cn/live/5022660/64k.mp3
茂名综合广播,https://lhttp.qingting.fm/live/20500088/64k.mp3
眉山交通音乐广播,https://lhttp.qtfm.cn/live/20207781/64k.mp3
眉山综合广播,https://lhttp-hw.qtfm.cn/live/4027/64k.mp3
梅河口人民广播电台,https://lhttp.qtfm.cn/live/20500115/64k.mp3
梅县客都之声,https://lhttp.qtfm.cn/live/5021942/64k.mp3
蒙阴广播,https://lhttp.qtfm.cn/live/15318571/64k.mp3
米东广播电台（新疆990音乐广播）,https://lhttp-hw.qtfm.cn/live/21001/64k.mp3
绵阳交通音乐广播,https://lhttp.qtfm.cn/live/4026/64k.mp3
绵阳新闻广播,https://lhttp.qtfm.cn/live/4024/64k.mp3
闽侯综合广播,https://lhttp-hw.qtfm.cn/live/20500236/64k.mp3
牟平广播电视台,https://lhttp.qtfm.cn/live/5022382/64k.mp3
牡丹广播电视台,https://lhttp.qingting.fm/live/15318316/64k.mp3
牡丹江综合广播,https://lhttp.qtfm.cn/live/5022434/64k.mp3
牡丹之声,https://lhttp.qtfm.cn/live/15318316/64k.mp3
南安市广播电视台综合广播,https://lhttp-hw.qtfm.cn/live/5021731/64k.mp3
南部交通音乐·南部人民广播电台,https://lhttp.qingting.fm/live/5022604/64k.mp3
南部新闻综合·南部人民广播电台,https://lhttp.qingting.fm/live/20525/64k.mp3
南昌交通音乐广播,https://lhttp.qtfm.cn/live/1804/64k.mp3
南川融媒体中心综合广播,https://lhttp-hw.qtfm.cn/live/15318405/64k.mp3
南康广播电台,https://lhttp.qtfm.cn/live/5021869/64k.mp3
南乐县广播节目,https://lhttp.qtfm.cn/live/20500136/64k.mp3
南宁990新闻台,https://lhttp.qtfm.cn/live/20358/64k.mp3
南通交通广播,https://lhttp.qtfm.cn/live/5021533/64k.mp3
南通私家车广播,https://lhttp.qtfm.cn/live/21327/64k.mp3
南通音乐广播,https://lhttp.qtfm.cn/live/21275/64k.mp3
南阳交通音乐广播,https://lhttp.qingting.fm/live/1212/64k.mp3
宁波经济广播,https://lhttp.qtfm.cn/live/1152/64k.mp3
宁波综合广播,https://lhttp-hw.qtfm.cn/live/1138/64k.mp3
宁海新闻综合广播 FM98.9,https://lhttp-hw.qtfm.cn/live/5022406/64k.mp3
宁夏交通广播,https://lhttp.qtfm.cn/live/1840/64k.mp3
怒江综合广播,https://lhttp.qtfm.cn/live/15318176/64k.mp3
攀枝花交通音乐广播,https://lhttp.qtfm.cn/live/4905/64k.mp3
蓬莱电台仙境之声,https://lhttp-hw.qtfm.cn/live/20500112/64k.mp3
蓬莱广播电视台,https://lhttp.qtfm.cn/live/20500112/64k.mp3
澎湃907   江阴人民广播电台,https://lhttp-hw.qtfm.cn/live/2789/64k.mp3
邳州人民广播电台,https://lhttp.qingting.fm/live/2809/64k.mp3
郫都综合广播·川味965,https://lhttp-hw.qtfm.cn/live/20500159/64k.mp3
平顶山交通广播,https://lhttp.qtfm.cn/live/5022421/64k.mp3
萍乡新闻综合广播,https://lhttp-hw.qtfm.cn/live/5022409/64k.mp3
泊头市广播电视台广播节目,https://lhttp.qtfm.cn/live/20500164/64k.mp3
濮阳交通广播,https://lhttp.qtfm.cn/live/1233/64k.mp3
濮阳新闻广播,https://lhttp.qingting.fm/live/20207739/64k.mp3
浦江人民广播电台,https://lhttp-hw.qtfm.cn/live/5021924/64k.mp3
普洱交通广播,https://lhttp.qingting.fm/live/20212429/64k.mp3
普洱综合广播,https://lhttp.qingting.fm/live/1938/64k.mp3
七星关人民广播电台,https://lhttp.qingting.fm/live/5021866/64k.mp3
蕲春综合广播,https://lhttp.qtfm.cn/live/5022252/64k.mp3
黔东南州凯里广播电台,https://lhttp.qtfm.cn/live/5022045/64k.mp3
黔西南旅游广播,https://lhttp-hw.qtfm.cn/live/5046/64k.mp3
巧家新闻综合广播 白鹤之声,https://lhttp-hw.qtfm.cn/live/20211704/64k.mp3
秦皇岛交通广播,https://lhttp.qingting.fm/live/20849/64k.mp3
秦皇岛音乐广播,https://lhttp-hw.qtfm.cn/live/20835/64k.mp3
青岛交通广播,https://lhttp.qingting.fm/live/1676/64k.mp3
青岛经济广播,https://lhttp.qingting.fm/live/1674/64k.mp3
FM95.2青岛故事广播,https://lhttp.qingting.fm/live/4956/64k.mp3
青岛音乐•体育广播,https://lhttp.qingting.fm/live/1677/64k.mp3
青岛FM9.26,https://lhttp.qtfm.cn/live/20176/64k.mp3
青海交通音乐广播 FM97.2,https://lhttp.qtfm.cn/live/5009/64k.mp3
清晨音乐台,https://lhttp.qingting.fm/live/4915/64k.mp3
濮阳好音乐1023,https://lhttp.qingting.fm/live/5021461/64k.mp3
清远综合广播,https://lhttp.qingting.fm/live/15318668/64k.mp3
清苑区105.8飞扬调频,https://lhttp.qingting.fm/live/5021803/64k.mp3
庆云县融媒体中心综合广播,https://lhttp-hw.qtfm.cn/live/5022403/64k.mp3
曲阳融媒FM90.4,https://lhttp-hw.qtfm.cn/live/20500219/64k.mp3
衢州新闻广播,https://lhttp.qingting.fm/live/20444/64k.mp3
泉州交通广播,https://lhttp.qingting.fm/live/15318189/64k.mp3
泉州新闻综合广播,https://lhttp.qingting.fm/live/15318346/64k.mp3
仁寿人民广播电台,https://lhttp-hw.qtfm.cn/live/5021453/64k.mp3
任丘人民广播电台,https://lhttp.qingting.fm/live/5022470/64k.mp3
任丘综合广播,https://lhttp-hw.qtfm.cn/live/5022470/64k.mp3
日照交通生活广播 RZBC-2,https://lhttp-hw.qtfm.cn/live/4005/64k.mp3
如东综合广播,https://lhttp.qingting.fm/live/20579/64k.mp3
汝州新闻综合广播FM99.8,https://lhttp-hw.qtfm.cn/live/5022650/64k.mp3
瑞安人民广播电台,https://lhttp.qingting.fm/live/1143/64k.mp3
三门人民广播电台,https://lhttp.qingting.fm/live/15318638/64k.mp3
三门峡交通文艺广播,https://lhttp-hw.qtfm.cn/live/15318227/64k.mp3
三明综合广播,https://lhttp.qtfm.cn/live/5022100/64k.mp3
三台人民广播电台,https://lhttp-hw.qtfm.cn/live/15318544/64k.mp3
三亚旅游之声103.8,https://lhttp.qingting.fm/live/15318203/64k.mp3
厦门经济交通广播,https://lhttp.qingting.fm/live/1738/64k.mp3
山东维语都市广播,https://lhttp-hw.qtfm.cn/live/20211680/64k.mp3
山东文艺广播,https://lhttp.qtfm.cn/live/20238/64k.mp3
山亭声动970,https://lhttp-hw.qtfm.cn/live/20500047/64k.mp3
山西广播电视台故事广播,https://lhttp.qingting.fm/live/5022511/64k.mp3
陕西交通广播,https://lhttp.qtfm.cn/live/1601/64k.mp3
陕西青少广播好听1055（经典流行金曲）,https://lhttp.qtfm.cn/live/4885/64k.mp3
陕西新闻广播,https://lhttp.qtfm.cn/live/1600/64k.mp3
陕西音乐广播,https://lhttp.qtfm.cn/live/4873/64k.mp3
上海交通广播 FM105.7,https://lhttp-hw.qtfm.cn/live/266/64k.mp3
上海经典音乐广播,https://lhttp.qingting.fm/live/267/64k.mp3
上海浦东FM100.1新娱乐广播,https://lhttp.qingting.fm/live/5022341/64k.mp3
上海浦东FM106.5东上海之声,https://lhttp.qingting.fm/live/21355/64k.mp3
上海天气台,https://lhttp.qtfm.cn/live/20500176/64k.mp3
上海戏剧曲艺广播 AM1197 FM97.2,https://lhttp-hw.qtfm.cn/live/269/64k.mp3
上海新闻广播,https://lhttp.qingting.fm/live/270/64k.mp3
上海长三角之声广播 FM89.9,https://lhttp-hw.qtfm.cn/live/275/64k.mp3
韶关综合广播,https://lhttp-hw.qtfm.cn/live/5022074/64k.mp3
邵阳经济广播,https://lhttp.qingting.fm/live/20500058/64k.mp3
绍兴交通广播,https://lhttp.qingting.fm/live/5053/64k.mp3
绍兴综合广播,https://lhttp.qingting.fm/live/5052/64k.mp3
深圳交通广播,https://lhttp.qingting.fm/live/1272/64k.mp3
深圳龙岗频道,https://lhttp.qingting.fm/live/20160/64k.mp3
深圳生活广播,https://lhttp.qingting.fm/live/1273/64k.mp3
深州综合频率FM106.9,https://lhttp-hw.qtfm.cn/live/20500238/64k.mp3
沈阳经典音乐广播,https://lhttp.qingting.fm/live/5022520/64k.mp3
沈阳新民广播FM103.9,https://lhttp.qingting.fm/live/5022535/64k.mp3
声音控电台,https://lhttp-hw.qtfm.cn/live/15318519/64k.mp3
十堰交通音乐广播,https://lhttp.qingting.fm/live/20342/64k.mp3
十堰综合广播,https://lhttp.qingting.fm/live/20338/64k.mp3
石家庄音乐广播,https://lhttp.qingting.fm/live/1654/64k.mp3
寿光广播电视台,https://lhttp.qtfm.cn/live/20500211/64k.mp3
双流人民广播电台,https://lhttp.qingting.fm/live/20211587/64k.mp3
顺德音乐之声,https://lhttp.qtfm.cn/live/20500150/64k.mp3
四川城市之音,https://lhttp.qtfm.cn/live/1111/64k.mp3
四川新闻广播,https://lhttp.qtfm.cn/live/4906/64k.mp3
四平交通文艺广播,https://lhttp-hw.qtfm.cn/live/5022465/64k.mp3
松原大众生活,https://lhttp.qtfm.cn/live/5082/64k.mp3
松原新闻综合广播,https://lhttp-hw.qtfm.cn/live/5079/64k.mp3
苏家屯区盛京FM105.6,https://lhttp.qtfm.cn/live/5022520/64k.mp3
苏州都市音乐广播,https://lhttp.qingting.fm/live/2803/64k.mp3
苏州儿童广播,https://lhttp.qingting.fm/live/2807/64k.mp3
苏州交通经济广播,https://lhttp.qingting.fm/live/2806/64k.mp3
苏州生活广播,https://lhttp.qingting.fm/live/2801/64k.mp3
苏州戏曲广播,https://lhttp.qingting.fm/live/20211622/64k.mp3
苏州新闻广播,https://lhttp.qingting.fm/live/2808/64k.mp3
宿迁汽车音乐台,https://lhttp.qingting.fm/live/21265/64k.mp3
宿州交通音乐广播,https://lhttp-hw.qtfm.cn/live/5022400/64k.mp3
宿州综合广播,https://lhttp-hw.qtfm.cn/live/5022399/64k.mp3
濉溪综合广播,https://lhttp-hw.qtfm.cn/live/20500240/64k.mp3
绥中综合广播,https://lhttp.qingting.fm/live/20211705/64k.mp3
随州交通经济广播,https://lhttp.qingting.fm/live/21027/64k.mp3
随州综合广播,https://lhttp.qingting.fm/live/20853/64k.mp3
遂宁交通旅游广播,https://lhttp.qingting.fm/live/20180/64k.mp3
遂宁综合广播,https://lhttp.qingting.fm/live/20182/64k.mp3
塔城汉语综合广播,https://lhttp.qtfm.cn/live/20500031/64k.mp3
塔城市综合广播,https://lhttp.qtfm.cn/live/20500145/64k.mp3
台山五邑旅游频道,https://lhttp.qingting.fm/live/5022062/64k.mp3
台州音乐广播,https://lhttp.qingting.fm/live/1144/64k.mp3
太仓综合广播,https://lhttp-hw.qtfm.cn/live/20207759/64k.mp3
太和广播电视台 FM104.3,https://lhttp-hw.qtfm.cn/live/15318579/64k.mp3
太原交通广播,https://lhttp-hw.qtfm.cn/live/4900/64k.mp3
太原经济广播,https://lhttp-hw.qtfm.cn/live/4018/64k.mp3
太原老年之声,https://lhttp.qingting.fm/live/20211701/64k.mp3
太原音乐广播,https://lhttp.qingting.fm/live/1185/64k.mp3
唐山经济广播,https://lhttp.qtfm.cn/live/15318431/64k.mp3
唐县经典913,https://lhttp-hw.qtfm.cn/live/20500222/64k.mp3
滕州广播电视台,https://lhttp-hw.qtfm.cn/live/5022611/64k.mp3
体坛速听,https://lhttp.qtfm.cn/live/20500171/64k.mp3
三门峡综合广播,https://lhttp-hw.qtfm.cn/live/5022134/64k.mp3
天门综合广播,https://lhttp.qtfm.cn/live/20500199/64k.mp3
天水综合频道,https://lhttp.qtfm.cn/live/20460/64k.mp3
天台人民广播电台,https://lhttp.qingting.fm/live/5022200/64k.mp3
天长综合频率,https://lhttp-hw.qtfm.cn/live/4854/64k.mp3
听·越剧,https://lhttp.qtfm.cn/live/20500178/64k.mp3
桐梓电台 综合广播,https://lhttp-hw.qtfm.cn/live/20212410/64k.mp3
铜陵交通生活广播,https://lhttp-hw.qtfm.cn/live/21305/64k.mp3
铜陵综合广播,https://lhttp.qingting.fm/live/21303/64k.mp3
铜仁新闻综合广播,https://lhttp.qingting.fm/live/20211615/64k.mp3
铜山县人民广播电台FM94.2,https://lhttp.qingting.fm/live/15318160/64k.mp3
铜山综合广播 徐州经典音乐FM942,https://lhttp-hw.qtfm.cn/live/15318160/64k.mp3
托峰明珠交通音乐·温宿人民广播电台,https://lhttp.qingting.fm/live/20207780/64k.mp3
宛城都市音乐广播,https://lhttp.qingting.fm/live/5022725/64k.mp3
万宁综合广播,https://lhttp-hw.qtfm.cn/live/20500237/64k.mp3
万盛融媒体中心综合广播,https://lhttp-hw.qtfm.cn/live/15318480/64k.mp3
威海新闻电台,https://lhttp.qingting.fm/live/20669/64k.mp3
威宁综合广播,https://lhttp-hw.qtfm.cn/live/5022342/64k.mp3
威远综合广播,https://lhttp-hw.qtfm.cn/live/20500102/64k.mp3
潍坊交通广播,https://lhttp.qtfm.cn/live/4014/64k.mp3
潍坊经济广播,https://lhttp.qtfm.cn/live/20839/64k.mp3
潍坊市潍城区 FM100.8城市之声,https://lhttp.qtfm.cn/live/20211696/64k.mp3
潍坊新闻广播·88.1音乐之声,https://lhttp.qtfm.cn/live/15318631/64k.mp3
渭南综合广播,https://lhttp.qingting.fm/live/5022388/64k.mp3
温州对农广播,https://lhttp.qingting.fm/live/1158/64k.mp3
温州交通广播,https://lhttp.qingting.fm/live/1156/64k.mp3
温州经济广播,https://lhttp.qtfm.cn/live/1157/64k.mp3
温州音乐之声,https://lhttp.qtfm.cn/live/1149/64k.mp3
温州新闻广播,https://lhttp.qtfm.cn/live/1155/64k.mp3
卧龙区台,https://lhttp.qtfm.cn/live/20500113/64k.mp3
乌海交通音乐广播,https://lhttp.qingting.fm/live/15318704/64k.mp3
乌海综合广播,https://lhttp.qingting.fm/live/15318706/64k.mp3
乌鲁木齐交通广播,https://lhttp.qtfm.cn/live/1919/64k.mp3
乌鲁木齐旅游音乐广播,https://lhttp.qtfm.cn/live/1920/64k.mp3
乌鲁木齐新闻广播,https://lhttp.qingting.fm/live/1918/64k.mp3
无锡交通广播,https://lhttp.qingting.fm/live/2780/64k.mp3
无锡经济广播,https://lhttp.qingting.fm/live/2778/64k.mp3
无锡梁溪之声,https://lhttp.qingting.fm/live/2782/64k.mp3
无锡新闻综合广播FM93.7,https://lhttp.qtfm.cn/live/2777/64k.mp3
无锡音乐广播,https://lhttp.qingting.fm/live/2779/64k.mp3
芜湖交通经济广播,https://lhttp-hw.qtfm.cn/live/5027/64k.mp3
芜湖音乐故事广播,https://lhttp.qtfm.cn/live/5028/64k.mp3
芜湖综合广播,https://lhttp-hw.qtfm.cn/live/5029/64k.mp3
五师人民广播电台双河之声,https://lhttp.qtfm.cn/live/20207772/64k.mp3
武汉经济广播,https://lhttp-hw.qtfm.cn/live/20200/64k.mp3
武汉新闻广播,https://lhttp.qingting.fm/live/20198/64k.mp3
武穴人民广播电台,https://lhttp.qingting.fm/live/5022071/64k.mp3
西安交通旅游广播,https://lhttp-hw.qtfm.cn/live/1611/64k.mp3
西安音乐广播,https://lhttp-hw.qtfm.cn/live/1612/64k.mp3
西宁交通文艺广播 FM104.3,https://lhttp.qtfm.cn/live/5022283/64k.mp3
西宁新闻综合广播 FM95.6,https://lhttp.qtfm.cn/live/5022282/64k.mp3
习水综合广播,https://lhttp-hw.qtfm.cn/live/15318201/64k.mp3
仙桃综合广播,https://lhttp-hw.qtfm.cn/live/20211562/64k.mp3
咸宁交通音乐广播,https://lhttp-hw.qtfm.cn/live/5068/64k.mp3
咸宁综合广播,https://lhttp-hw.qtfm.cn/live/5067/64k.mp3
献县人民广播电台,https://lhttp.qingting.fm/live/5022603/64k.mp3
湘潭交通广播,https://lhttp.qingting.fm/live/21269/64k.mp3
湘潭新闻综合广播 私家车音乐广播FM88.2,https://lhttp.qingting.fm/live/15318549/64k.mp3
襄阳文化教育广播,https://lhttp.qingting.fm/live/5057/64k.mp3
襄州综合广播 都市965汽车音乐广播,https://lhttp-hw.qtfm.cn/live/20500108/64k.mp3
项城936 项城综艺交通广播,https://lhttp-hw.qtfm.cn/live/15318335/64k.mp3
项城广播-国风国潮105.9,https://lhttp-hw.qtfm.cn/live/20210757/64k.mp3
孝昌964电台,https://lhttp-hw.qtfm.cn/live/15318546/64k.mp3
孝感交通音乐广播,https://lhttp-hw.qtfm.cn/live/5022063/64k.mp3
孝感综合广播,https://lhttp-hw.qtfm.cn/live/5022064/64k.mp3
辛集综合广播,https://lhttp.qtfm.cn/live/5021959/64k.mp3
新安县乐享1007,https://lhttp.qtfm.cn/live/20500141/64k.mp3
新都区广播电视台综合广播 新声905,https://lhttp-hw.qtfm.cn/live/20500221/64k.mp3
新疆文化旅游广播,https://lhttp.qtfm.cn/live/1909/64k.mp3
新密综合广播,https://lhttp-hw.qtfm.cn/live/20500144/64k.mp3
新乡交通广播,https://lhttp.qtfm.cn/live/1229/64k.mp3
新乡综合广播,https://lhttp.qtfm.cn/live/1228/64k.mp3
新兴电台,https://lhttp.qingting.fm/live/20211602/64k.mp3
新野综合广播 FM89.8,https://lhttp-hw.qtfm.cn/live/20500242/64k.mp3
新余新闻广播,https://lhttp-hw.qtfm.cn/live/20178/64k.mp3
信阳广播二套,https://lhttp.qtfm.cn/live/15318156/64k.mp3
信阳平桥广播,https://lhttp.qingting.fm/live/15318156/64k.mp3
信仰广播一套,https://lhttp.qtfm.cn/live/5021977/64k.mp3
星空电台 STAR RADIO,https://lhttp-hw.qtfm.cn/live/5022379/64k.mp3
邢台爱在104（沙河市融媒体中心）,https://lhttp-hw.qtfm.cn/live/5022484/64k.mp3
邢台新闻广播,https://lhttp.qingting.fm/live/20211628/64k.mp3
兴宁电台,https://lhttp-hw.qtfm.cn/live/20500218/64k.mp3
兴义市广播电视台,https://lhttp-hw.qtfm.cn/live/20500110/64k.mp3
盱眙综合广播,https://lhttp-hw.qtfm.cn/live/20500051/64k.mp3
徐州农村广播（蜻蜓FM）,https://lhttp-hw.qtfm.cn/live/20211623/64k.mp3
许昌交通广播,https://lhttp.qingting.fm/live/5022095/64k.mp3
叙州综合广播 汽车音乐广播FM94.2,https://lhttp-hw.qtfm.cn/live/20500137/64k.mp3
烟台交通广播,https://lhttp.qtfm.cn/live/1684/64k.mp3
烟台经典音乐广播,https://lhttp.qingting.fm/live/20500097/64k.mp3
烟台音乐广播,https://lhttp.qtfm.cn/live/1683/64k.mp3
盐城滨海广播,https://lhttp-hw.qtfm.cn/live/20207779/64k.mp3
盐城交通广播,https://lhttp-hw.qtfm.cn/live/20326/64k.mp3
盐城经济生活广播,https://lhttp.qtfm.cn/live/20326/64k.mp3
盐城农村广播·经典882,https://lhttp.qtfm.cn/live/20332/64k.mp3
盐城综合广播,https://lhttp.qtfm.cn/live/20330/64k.mp3
偃师综合广播,https://lhttp.qingting.fm/live/20211321/64k.mp3
郾城人民广播电台,https://lhttp.qingting.fm/live/15318300/64k.mp3
扬州邗江广播FM96.7,https://lhttp-hw.qtfm.cn/live/20211632/64k.mp3
扬州交通广播,https://lhttp.qingting.fm/live/2804/64k.mp3
扬州经济音乐广播,https://lhttp.qingting.fm/live/2805/64k.mp3
阳江综合广播,https://lhttp.qtfm.cn/live/15318429/64k.mp3
阳泉交通广播,https://lhttp.qingting.fm/live/15318165/64k.mp3
阳泉最爱音乐台,https://lhttp.qingting.fm/live/20211652/64k.mp3
阳泉综合广播,https://lhttp.qingting.fm/live/15318568/64k.mp3
阳信广播电视台,https://lhttp.qtfm.cn/live/5021991/64k.mp3
仪征人民广播电台,https://lhttp.qingting.fm/live/15318182/64k.mp3
宜昌音乐广播,https://lhttp.qingting.fm/live/20567/64k.mp3
宜昌新闻综合广播,https://lhttp.qingting.fm/live/20565/64k.mp3
宜兴交通广播,https://lhttp.qingting.fm/live/3982/64k.mp3
宜章综合广播,https://lhttp.qtfm.cn/live/15318691/64k.mp3
义安电台,https://lhttp.qingting.fm/live/5021979/64k.mp3
义乌交通,https://lhttp.qtfm.cn/live/20533/64k.mp3
义乌新闻,https://lhttp.qtfm.cn/live/20537/64k.mp3
益阳交通广播,https://lhttp-hw.qtfm.cn/live/15318153/64k.mp3
益阳综合广播,https://lhttp.qingting.fm/live/20314/64k.mp3
应城市融媒体中心综合广播,https://lhttp-hw.qtfm.cn/live/20500227/64k.mp3
英德综合广播,https://lhttp.qtfm.cn/live/5022392/64k.mp3
鹰潭交通音乐广播,https://lhttp.qingting.fm/live/5022036/64k.mp3
鹰潭综合广播,https://lhttp.qingting.fm/live/5022035/64k.mp3
颍上广播电视台FM96.2,https://lhttp-hw.qtfm.cn/live/20500039/64k.mp3
永吉县魅力FM1008,https://lhttp.qtfm.cn/live/5021975/64k.mp3
永康电台FM106.6,https://lhttp.qtfm.cn/live/5022570/64k.mp3
尤溪综合广播,https://lhttp-hw.qtfm.cn/live/5022498/64k.mp3
榆树综合广播,https://lhttp-hw.qtfm.cn/live/20500231/64k.mp3
玉环综合广播,https://lhttp-hw.qtfm.cn/live/20212390/64k.mp3
978玉林城市电台,https://lhttp.qingting.fm/live/1762/64k.mp3
玉溪交通旅游广播,https://lhttp.qingting.fm/live/20211563/64k.mp3
玉溪新闻综合广播,https://lhttp.qingting.fm/live/5022031/64k.mp3
垣曲人民广播电台,https://lhttp.qingting.fm/live/20500090/64k.mp3
圆环之理广播电台,https://lhttp.qtfm.cn/live/5022308/64k.mp3
岳阳交通广播,https://lhttp.qingting.fm/live/20987/64k.mp3
岳阳经济广播,https://lhttp-hw.qtfm.cn/live/5022391/64k.mp3
岳阳时尚广播EASY FM,https://lhttp.qingting.fm/live/5022391/64k.mp3
岳阳县综合广播,https://lhttp-hw.qtfm.cn/live/20500129/64k.mp3
岳阳综合广播,https://lhttp.qingting.fm/live/20989/64k.mp3
云浮综合广播,https://lhttp.qingting.fm/live/5022442/64k.mp3
云梦综合台,https://lhttp.qtfm.cn/live/20500204/64k.mp3
云南民族广播,https://lhttp.qtfm.cn/live/1933/64k.mp3
云霄综合广播,https://lhttp-hw.qtfm.cn/live/20500106/64k.mp3
运城金荔枝经典流行音乐广播电台,https://lhttp-hw.qtfm.cn/live/15318194/64k.mp3
枣强综合广播 年代995,https://lhttp-hw.qtfm.cn/live/20500202/64k.mp3
枣庄交通·文艺广播,https://lhttp.qtfm.cn/live/1688/64k.mp3
枣庄经济生活广播,https://lhttp.qtfm.cn/live/1687/64k.mp3
枣庄综合广播,https://lhttp.qtfm.cn/live/1686/64k.mp3
湛江综合广播,https://lhttp-hw.qtfm.cn/live/20617/64k.mp3
张家港综合广播,https://lhttp.qtfm.cn/live/5021877/64k.mp3
章丘广播电视台,https://lhttp.qtfm.cn/live/20212207/64k.mp3
漳浦综合广播,https://lhttp-hw.qtfm.cn/live/5022658/64k.mp3
漳州交通广播,https://lhttp.qingting.fm/live/1743/64k.mp3
漳州综合广播,https://lhttp.qingting.fm/live/1742/64k.mp3
长春交通之声,https://lhttp.qtfm.cn/live/4967/64k.mp3
长春经济广播U FM88.0,https://lhttp.qingting.fm/live/4850/64k.mp3
长春新闻综合广播,https://lhttp.qingting.fm/live/5013/64k.mp3
长江水上安全信息台·长江之声,https://lhttp-hw.qtfm.cn/live/5021868/64k.mp3
长沙城市之声,https://lhttp.qingting.fm/live/4237/64k.mp3
长沙交通广播,https://lhttp.qingting.fm/live/3967/64k.mp3
长沙市望城区人民广播电台,https://lhttp.qingting.fm/live/5022076/64k.mp3
长沙新闻广播,https://lhttp.qtfm.cn/live/4877/64k.mp3
长沙音乐广播,https://lhttp.qtfm.cn/live/20847/64k.mp3
长沙Big Radio 快乐886,https://lhttp.qingting.fm/live/20847/64k.mp3
长垣广播电视台综合广播,https://lhttp-hw.qtfm.cn/live/15318663/64k.mp3
长治综合广播,https://lhttp.qtfm.cn/live/5021874/64k.mp3
昭通乌蒙之声新闻综合广播,https://lhttp-hw.qtfm.cn/live/21249/64k.mp3
诏安广播电视台综合广播,https://lhttp-hw.qtfm.cn/live/20500186/64k.mp3
肇庆高新之声,https://lhttp-hw.qtfm.cn/live/20500213/64k.mp3
镇海104.7 Nice FM,https://lhttp-hw.qtfm.cn/live/20033/64k.mp3
镇雄新闻综合广播,https://lhttp-hw.qtfm.cn/live/20210752/64k.mp3
郑州交通广播,https://lhttp.qtfm.cn/live/1211/64k.mp3
郑州经济生活广播,https://lhttp.qtfm.cn/live/1221/64k.mp3
郑州人民广播电台 交通广播,https://lhttp.qingting.fm/live/1211/64k.mp3
郑州人民广播电台 文化娱乐广播,https://lhttp.qingting.fm/live/1222/64k.mp3
郑州人民广播电台 新闻广播,https://lhttp.qingting.fm/live/1220/64k.mp3
郑州新闻综合广播,https://lhttp.qtfm.cn/live/1220/64k.mp3
郑州音乐广播,https://lhttp.qtfm.cn/live/4921/64k.mp3
织金人民广播电台综合广播,https://lhttp.qingting.fm/live/20500037/64k.mp3
中国·汤阴 FM90.5,https://lhttp-hw.qtfm.cn/live/20500205/64k.mp3
中江综合广播年代音乐994,https://lhttp.qtfm.cn/live/20500148/64k.mp3
周村区广播电视台,https://lhttp-hw.qtfm.cn/live/20500132/64k.mp3
周口交通广播,https://lhttp-hw.qtfm.cn/live/15318700/64k.mp3
周口综合广播,https://lhttp.qtfm.cn/live/20212215/64k.mp3
株洲交通广播,https://lhttp-hw.qtfm.cn/live/3971/64k.mp3
珠海先锋951·综合广播,https://lhttp.qingting.fm/live/1274/64k.mp3
驻马店综合广播,https://lhttp-hw.qtfm.cn/live/5022118/64k.mp3
涿州人民广播电台,https://lhttp.qingting.fm/live/20211619/64k.mp3
涿州综合广播年代音乐959,https://lhttp.qtfm.cn/live/5021381/64k.mp3
淄川广播电视台,https://lhttp-hw.qtfm.cn/live/20211598/64k.mp3
自贡文化旅游广播,https://lhttp.qtfm.cn/live/20529/64k.mp3
自贡综合广播,https://lhttp.qtfm.cn/live/20207784/64k.mp3
邹平市融媒体中心综合广播,https://lhttp-hw.qtfm.cn/live/5022097/64k.mp3
遵义综合广播,https://lhttp.qingting.fm/live/20741/64k.mp3
Alxa Chinese Radio,https://lhttp.qingting.fm/live/5022521/64k.mp3
AsiaFM HD音乐台【HTTPS】,https://lhttp.qtfm.cn/live/15318341/64k.mp3
AsiaFM亚洲经典台,https://lhttp.qingting.fm/live/5021912/64k.mp3
AsiaFM亚洲音乐台,https://lhttp.qingting.fm/live/4581/64k.mp3
Auto FM汽车联播网,https://lhttp.qtfm.cn/live/15318569/64k.mp3
Beijing Art,https://lhttp.qingting.fm/live/333/64k.mp3
Beijing Metro,https://lhttp.qingting.fm/live/5022463/64k.mp3
BIG BIG MIX – 乐享音乐 标清,https://lhttp-hw.qtfm.cn/live/4913/64k.mp3
Changchi News Radio,https://lhttp.qingting.fm/live/5021874/64k.mp3
Changchi Traffic Radio,https://lhttp.qingting.fm/live/5021851/64k.mp3
Changsha Music,https://lhttp.qingting.fm/live/4930/64k.mp3
DLR-5 大连音乐广播,https://lhttp.qingting.fm/live/1084/64k.mp3
First Financial Broadcast,https://lhttp.qingting.fm/live/276/64k.mp3
FM101仙居融媒体广播,https://lhttp-hw.qtfm.cn/live/5021908/64k.mp3
FM102.4 靖江广播电台（蜻蜓mp3线路）,https://lhttp-hw.qtfm.cn/live/15318120/64k.mp3
FM104.1北岳之声 浑源人民广播电台,https://lhttp-hw.qtfm.cn/live/20212209/64k.mp3
FM104.7 澧县人民广播电台,https://lhttp-hw.qtfm.cn/live/15318178/64k.mp3
FM105平阳电台,https://lhttp-hw.qtfm.cn/live/5022624/64k.mp3
FM89.8烟台汽车音乐广播,https://lhttp.qingting.fm/live/5022382/64k.mp3
Fm891线上音乐台,https://lhttp.qtfm.cn/live/20500215/64k.mp3
FM93,https://lhttp.qingting.fm/live/4522/64k.mp3
FM98.3如皋人民广播电台,https://lhttp-hw.qtfm.cn/live/20207734/64k.mp3
FM98.6城市音乐广播·信都区融媒体中心,https://lhttp.qingting.fm/live/20500196/64k.mp3
FM99.1大连都市之声广播,https://lhttp.qtfm.cn/live/1086/64k.mp3
FM998 舟山新闻综合广播,https://lhttp.qingting.fm/live/1160/64k.mp3
Fujian News,https://lhttp.qingting.fm/live/1731/64k.mp3
Harbin Literature & Art Radio,https://lhttp.qingting.fm/live/20083/64k.mp3
Harbin News Radio,https://lhttp.qingting.fm/live/20077/64k.mp3
Hebei Economics,https://lhttp.qingting.fm/live/1645/64k.mp3
Hebei Literature & Arts,https://lhttp.qingting.fm/live/4868/64k.mp3
Hebei Music,https://lhttp.qingting.fm/live/1649/64k.mp3
Hebei News,https://lhttp.qingting.fm/live/1644/64k.mp3
Hebei Rural,https://lhttp.qingting.fm/live/1650/64k.mp3
Hebei Traffic,https://lhttp.qingting.fm/live/1646/64k.mp3
Kiangsi Tourist Radio,https://lhttp.qingting.fm/live/20133/64k.mp3
MY FM全国音乐频道——FM106.3  长春少儿与老年生活广播,https://lhttp.qingting.fm/live/4984/64k.mp3
MY FM全国音乐频道·广州,https://lhttp.qingting.fm/live/20194/64k.mp3
Nice Radio 永安广播电视台综合广播,https://lhttp-hw.qtfm.cn/live/15318388/64k.mp3
Ningbo Economics,https://lhttp.qingting.fm/live/1152/64k.mp3
Ningbo News,https://lhttp.qingting.fm/live/1138/64k.mp3
Ningbo Traffic,https://lhttp.qingting.fm/live/1140/64k.mp3
Peony River News Radio,https://lhttp.qingting.fm/live/5022434/64k.mp3
RBC,https://lhttp.qingting.fm/live/345/64k.mp3
Shansi Agriculture Radio,https://lhttp.qingting.fm/live/1186/64k.mp3
Shansi Economics Radio,https://lhttp.qingting.fm/live/20501/64k.mp3
Shansi Literature & Art Radio,https://lhttp.qingting.fm/live/20485/64k.mp3
Shansi Traffic Radio,https://lhttp.qingting.fm/live/20007/64k.mp3
Shantung Life Radio,https://lhttp.qingting.fm/live/20240/64k.mp3
VOK 库尔勒梨城之声 FM105.3,https://lhttp-hw.qtfm.cn/live/20212425/64k.mp3
Weifang Private Car Radio,https://lhttp.qingting.fm/live/20839/64k.mp3
Yantai Economics,https://lhttp.qingting.fm/live/1683/64k.mp3
Yantai News,https://lhttp.qingting.fm/live/1682/64k.mp3
Zhejiang Economic,https://lhttp.qingting.fm/live/4519/64k.mp3
Zhejiang Ladies,https://lhttp.qingting.fm/live/4524/64k.mp3
Zhejiang Music,https://lhttp.qingting.fm/live/4866/64k.mp3
香港电台第一台,https://rthkradio1-live.akamaized.net/hls/live/2035313/radio1/index_64_a.m3u8,news
香港电台第二台,https://rthkradio2-live.akamaized.net/hls/live/2040078/radio2/index_64_a.m3u8,music
香港电台第三台,https://rthkradio3-live.akamaized.net/hls/live/2040079/radio3/index_64_a.m3u8,news
香港电台第四台,https://rthkradio4-live.akamaized.net/hls/live/2040080/radio4/index_64_a.m3u8,music
香港电台第五台,https://rthkradio5-live.akamaized.net/hls/live/2040081/radio5/index_64_a.m3u8,culture
香港电台第六台,https://rthkradiocnrhk-live.akamaized.net/hls/live/2046111/radiocnrhk/index_64_a.m3u8,news
香港电台第七台 普通话台,https://rthkradiopth-live.akamaized.net/hls/live/2040082/radiopth/index_64_a.m3u8,news
香港电台第八台 大湾区之声,https://rthkradiocmgrgb-live.akamaized.net/hls/live/2046112/radiocmgrgb/index_64_a.m3u8,news
香港新城电台财经台,https://1716664847.rsc.cdn77.org/1716664847/tracks-a1/mono.ts.m3u8,economy
香港新城电台知讯台,https://1603884249.rsc.cdn77.org/1603884249/index.m3u8,news
香港新城电台采讯台,https://1946218710.rsc.cdn77.org/1946218710/index.m3u8,traffic
香港之声,https://satellitepull.cnr.cn/live/wxxgzs/playlist.m3u8,news
澳门绿邨电台,https://macaofm995.com/hls1/fm995.m3u8,music
澳门城市电台 CityFM,https://lhttp-hw.qtfm.cn/live/20500153/64k.mp3,music
台湾中广新闻网,https://n03.rcs.revma.com/78fm9wyy2tzuv,news
台湾中广流行网,https://n03.rcs.revma.com/aw9uqyxy2tzuv,music
台湾中广音乐网,https://n03.rcs.revma.com/ndk05tyy2tzuv,music
台湾飞碟联播网,https://n10.rcs.revma.com/em90w4aeewzuv,music
台湾九八新闻台,https://n17a-eu.rcs.revma.com/pntx1639ntzuv,news
台湾ICRT,https://n27a-eu.rcs.revma.com/nkdfurztxp3vv,music
台湾台北电台,https://stream.ginnet.cloud/live0130lo-yfyo/_definst_/am/playlist.m3u8,talk
台湾高雄广播电台,https://n13.rcs.revma.com/pet2dvug1bkvv,talk
台湾高雄港都广播,https://n10.rcs.revma.com/q2m07dc59duvv,music
台湾亚洲电台 AsiaFM,https://n13.rcs.revma.com/xpgtqc74hv8uv,music
台湾IC之音竹科广播,https://n01a-eu.rcs.revma.com/7mnq8rt7k5zuv,talk
台湾佳音经典音乐网,https://stream.ginnet.cloud/live0119lo-p4rb/_definst_/classic/playlist.m3u8,music
台湾正声广播公司,https://flv.ccdntech.com/live/_definst_/mp4:vod117_Live/live1/playlist.m3u8,news
台湾Alian原住民族广播,https://streamipcfapp.akamaized.net/live2/_definst_/fm963/playlist.m3u8,culture
台湾世新广播电台,https://stream.ginnet.cloud/live0115lo-89xv/_definst_/fm881/playlist.m3u8,talk
`

/**
 * 解析原始数据，生成 RadioStation 数组（去重）
 */
function parseLocalStations(): RadioStation[] {
  const lines = rawData.trim().split('\n').filter(line => line.trim())
  const seenUrls = new Set<string>()
  const stations: RadioStation[] = []

  for (const line of lines) {
    const parts = line.split(',').map(s => s.trim())
    if (parts.length < 2) continue
    const name = parts[0]
    const url = parts[1]
    if (!url || seenUrls.has(url)) continue
    seenUrls.add(url)

    // 第三列可以直接写标签；没写就按台名关键词推断
    let tags = parts[2] ? parts[2].trim() : ''
    if (!tags) {
      if (name.includes('音乐') || name.includes('Music') || name.includes('FM')) tags += 'music,'
      if (name.includes('新闻') || name.includes('News')) tags += 'news,'
      if (name.includes('交通') || name.includes('Traffic')) tags += 'traffic,'
      if (name.includes('文艺') || name.includes('文化')) tags += 'culture,'
      if (name.includes('经济') || name.includes('财经')) tags += 'economy,'
      if (name.includes('体育') || name.includes('Sport')) tags += 'sports,'
      if (name.includes('故事') || name.includes('评书')) tags += 'story,'
      if (name.includes('生活')) tags += 'life,'
      if (name.includes('乡村') || name.includes('农村')) tags += 'countryside,'
      if (name.includes('教育')) tags += 'education,'
      if (name.includes('蒙古') || name.includes('藏语') || name.includes('朝鲜语')) tags += 'ethnic,'
      tags = tags.replace(/,$/, '')
    }

    // 台标优先级：蜻蜓官方封面 -> 源站真台标 -> 本地电视/卫视台标 -> 生成式徽标
    const qtId = url.match(/lhttp(?:-hw)?\.(?:qingting\.fm|qtfm\.cn)\/live\/(\d+)\//i)?.[1]
    const localLogo = nameLogos[name]
    const favicon =
      (qtId && qtfmLogos[qtId]) ||
      streamLogos[url] ||
      (localLogo ? `${import.meta.env.BASE_URL}${localLogo}` : '') ||
      generateIconDataUrl(name)

    stations.push({
      stationuuid: `local_${url.replace(/[^a-zA-Z0-9]/g, '_')}`,
      name,
      url,
      url_resolved: url,
      homepage: '',
      favicon,
      tags,
      country: '中国',
      countrycode: 'CN',
      state: '',
      language: '中文',
      languagecodes: 'zh',
      votes: 0,
      codec: '',
      bitrate: 0,
      hls: /\.m3u8(\?|#|$)/i.test(url) ? 1 : 0, // 仅 m3u8 为 HLS，mp3 直连走 audio.src
      lastcheckok: 1,
      clickcount: 0,
      clicktrend: 0,
      geo_lat: null,
      geo_long: null,
    })
  }
  return stations
}

// 导出本地电台列表
export const localStations: RadioStation[] = parseLocalStations()
