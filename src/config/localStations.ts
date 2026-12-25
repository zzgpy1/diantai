// src/config/localStations.ts
import type { RadioStation } from '@/types/radio'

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

    stations.push({
      stationuuid: `local_${url.replace(/[^a-zA-Z0-9]/g, '_')}`,
      name,
      url,
      url_resolved: url,
      homepage: '',
      favicon: '',
      tags,
      country: '中国',
      countrycode: 'CN',
      state: '',
      language: '中文',
      languagecodes: 'zh',
      votes: 0,
      codec: '',
      bitrate: 0,
      hls: 1, // m3u8/HLS 流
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
