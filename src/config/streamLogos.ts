/**
 * 按流地址索引的电台台标（来自百宝箱电台库 favicon 字段，均为源站/图床真图）
 * 用于覆盖蜻蜓之外的央广、阿基米德、各省市台；取不到的台由生成式徽标兜底
 */
export const streamLogos: Record<string, string> = {
  'https://satellitepull.cnr.cn/live/wxzgzs/playlist.m3u8': 'https://ytmedia.radio.cn/CCYT/202302/09/16/ooaRWbtET4tHDAMFR2023020916528.png',  // 中国之声
  'https://satellitepull.cnr.cn/live/wxjjzs/playlist.m3u8': 'https://ytmedia.radio.cn/CCYT/202302/09/16/Ugh1gKpGMpZRjhaxOz3lk4xS2023020916974.png',  // 经济之声
  'https://satellitepull.cnr.cn/live/wxyyzs/playlist.m3u8': 'https://ytmedia.radio.cn/CCYT/202302/09/17/j5t4Bt3drpLhkZnDREc2023020917793.png',  // 音乐之声
  'https://satellitepull.cnr.cn/live/wxdszs/playlist.m3u8': 'https://ytmedia.radio.cn/CCYT/202302/09/17/HRdlznt8YcKTRJdZsE8SXJRsFzZaVJlJJ2023020917172.png',  // 经典音乐广播
  'https://satellitepull.cnr.cn/live/wxzgjtgb/playlist.m3u8': 'https://ytmedia.radio.cn/CCYT/202505/19/18/8jLzVYGQuoQrHLIljfYQxUeOssaU12f5xAiFGZr2025051918831.jpg',  // 中国交通广播
  'https://satellitepull.cnr.cn/live/wxwyzs/playlist.m3u8': 'https://ytmedia.radio.cn/CCYT/202302/09/17/yxIcj6Jaem8nTuSZiQGzESHnX2023020917766.png',  // 文艺之声
  'https://satellitepull.cnr.cn/live/wxlnzs/playlist.m3u8': 'https://ytmedia.radio.cn/CCYT/202302/10/14/9iLXHwkkaOWXQtMFpl2023021014630.png',  // 老年之声
  'https://satellitepull.cnr.cn/live/wxzhzs/playlist.m3u8': 'https://ytmedia.radio.cn/CCYT/202306/12/18/Tmqb0FNuYzW6u5Ym7LhxxSemBelX3h7I70gh2023061218805.jpg',  // 台海之声
  'https://livehhhttps.sxrtv.com/lsdream/ShhImpz/s2kihgI.m3u8': 'https://pic.qtfm.cn/2020/0404/20200404115229.jpeg',  // 山西经济广播 FM95.8
  'https://livehhhttps.sxrtv.com/lsdream/ZXd18m6/656gXg1.m3u8': 'https://pic.qtfm.cn/2020/0404/20200404115850.jpeg',  // 山西健康之声 FM105.9
  'https://livehhhttps.sxrtv.com/lsdream/E0fzoNN/p4ng0gz.m3u8': 'https://pic.qtfm.cn/2018/1025/20181025115102.jpeg',  // 山西交通广播 FM88.0
  'https://livehhhttps.sxrtv.com/lsdream/b76X89S/a72e7gX.m3u8': 'https://pic.qtfm.cn/2018/0214/20180214113747.jpeg',  // 山西农村广播 AM603
  'https://livehhhttps.sxrtv.com/lsdream/fSd88q5/c40hSg8.m3u8': 'https://pic.qtfm.cn/2016/0125/20160125094414474.jpg',  // 山西文艺广播 FM101.5
  'https://livehhhttps.sxrtv.com/lsdream/B69dQ5S/389d6gm.m3u8': 'http://pic.qingting.fm/2013/channel_logo/4932.jpg',  // 山西音乐广播 FM94.0
  'https://livehhhttps.sxrtv.com/lsdream/2qcOq3f/x5ffqgO.m3u8': 'https://pic.qtfm.cn/2016/0425/20160425145725344.png',  // 山西故事广播 FM88.6
  'https://satellitepull.cnr.cn/live/wxahjtgb/playlist.m3u8': 'https://pic.qtfm.cn/2020/0311/20200311053004.png',  // 安徽交通广播
  'https://rscdn.ajmide.com/r_3146/nglive_3146.m3u8': 'https://upload-qn.ajmide.com/image/2023/08/25/1c766ebbb3858c74659e2b04a0426033.jpg@350w_1l',  // 巴赫电台
  'https://play.kankanlive.com/live/1720516773210367.m3u8': 'https://nginx-bys.xgsyun.com/bys/site1/resource/tv/bys/202310/17/2bb160c8-01c6-4cc7-82c8-f4bc23e5432b.png',  // 白银新闻综合广播
  'https://rscdn.ajmide.com/r_3145/nglive_3145.m3u8': 'https://upload-qn.ajmide.com/image/2023/08/25/3b5033e3088b96f7b33d7ef4ca5e824a.jpg@350w_1l',  // 贝多芬电台
  'https://play.kankanlive.com/live/1745231947900292.m3u8': 'https://nginx-dxs.xgsyun.com/dxs/site1/resource/tv/dxs/202312/21/0361207d-d032-4b80-948f-96c28f40d76a.png',  // 定西交通广播
  'https://play.kankanlive.com/live/1745232015441290.m3u8': 'https://nginx-dxs.xgsyun.com/dxs/site1/resource/tv/dxs/202312/21/04eeed37-9520-41ae-be2c-a225b72ee773.jpg',  // 定西综合广播
  'https://play.kankanlive.com/live/1698383289889932.m3u8': 'https://nginx-dhs.xgsyun.com/dhs/site1/resource/tv/dhs/202310/27/3892bc2d-afe0-4c1a-b4e2-3a14103a6425.jpg',  // 敦煌之声
  'https://live.nxw.org.cn/lsdream/oRu0aoe/4096/live.m3u8': 'http://pic.qingting.fm/2017/0413/20170413110818.jpeg',  // 鄂尔多斯汉语综合广播
  'https://live.nxw.org.cn/lsdream/H2qFv3M/4096/live.m3u8': 'http://pic.qingting.fm/2018/1026/20181026124803.jpeg',  // 鄂尔多斯文体交通广播
  'https://rscdn.ajmide.com/r_3164/nglive_3164.m3u8': 'https://upload-qn.ajmide.com/image/2023/08/25/453180a8ecc0ab45acb642e2f3275c7a.jpg@350w_1l',  // 风声电台
  'https://rscdn.ajmide.com/r_1798/nglive_1798.m3u8': 'https://img-ossimg-qn.ajmide.com/program/30069-1GGtrK_186x169.png@350w_1l',  // 抚顺经济交通广播
  'https://rscdn.ajmide.com/r_1801/nglive_1801.m3u8': 'https://upload-qn.ajmide.com/p/image/202011/08/200-JzihHNd3tA1604825119397_321x321.jpg@350w_1l',  // 抚顺音乐广播
  'https://rscdn.ajmide.com/r_1800/nglive_1800.m3u8': 'https://upload-qn.ajmide.com/p/image/202011/11/200-zEwr8FE8DB1605103502756_499x499.jpg@350w_1l',  // 抚顺综合广播
  'https://play.kankanlive.com/live/1715588420818938.m3u8': 'https://nginx-gnz.xgsyun.com/gnz/site1/resource/app/icon/1696668551376af9701fa-3904-4271-9039-73cca070eaf3.png',  // 甘南综合广播
  'https://rscdn.ajmide.com/r_1224/nglive_1224.m3u8': 'https://jiangsu-10.zos.ctyun.cn/gansu/rBploJrGFrame%20427319549.png',  // 甘肃交通广播
  'https://rscdn.ajmide.com/r_1246/nglive_1246.m3u8': 'https://jiangsu-10.zos.ctyun.cn/gansu/hQP9aqJpFrame%20427319548.png',  // 甘肃农村广播
  'https://rscdn.ajmide.com/r_1249/nglive_1249.m3u8': 'https://jiangsu-10.zos.ctyun.cn/gansu/3jhZLtbhFrame%20427319550.png',  // 甘肃新闻综合广播
  'https://live1.gatv.com.cn:90/live/LYJT.m3u8': 'https://pic.qtfm.cn/2016/0329/2016032916315790.png',  // 广安交通旅游广播
  'https://stream.bbrtv.com:10443/hls/scGbVLJGR/scGbVLJGR_live.m3u8': 'https://pic.qtfm.cn/2022/0528/20220528105727.jpeg',  // 广西交通广播
  'https://rscdn.ajmide.com/r_1090/nglive_1090.m3u8': 'https://pic.qtfm.cn/2023/0519/20230519102904.png',  // 广州青少年广播
  'https://play-a2.quklive.com/live/1763082752100268.m3u8': 'http://pic.qingting.fm/2017/0123/20170123055120.jpeg',  // 贵港综合广播 金曲1019
  'https://live2.hkbtv.cn/live/fm1044.m3u8': 'http://pic.qtfm.cn/sso/48/1750988323778_kYAImyfh7.png!200',  // 海口生活广播 FM104.4
  'https://live2.hkbtv.cn/live/fm916.m3u8': 'http://pic.qtfm.cn/2018/0102/20180102115350.jpeg!200',  // 海口音乐广播 WHIZRADIO
  'https://rscdn.ajmide.com/r_3137/nglive_3137.m3u8': 'http://pic.qingting.fm/sso/48/1680485207774_HK_nYIlK3.jpeg',  // 海浪电台
  'https://rscdn.ajmide.com/r_3844/nglive_3844.m3u8': 'https://upload-qn.ajmide.com/image/2025/11/28/94f7d0bb35ea74f8626819e9f8aee261.png@350w_1l',  // 好学电台
  'https://rscdn.ajmide.com/r_175/nglive_175.m3u8': 'http://pic.qingting.fm/2025/0604/20250604044418.jpeg',  // 合肥文旅广播
  'https://radio.pull.hebtv.com/live/hebjt.m3u8': 'http://pic.qingting.fm/2017/0411/20170411011252.jpeg',  // 河北交通广播
  'https://radio.pull.hebtv.com/live/hebly.m3u8': 'http://pic.qingting.fm/2012/0703/20120703040517929.jpg',  // 河北旅游文化广播
  'https://radio.pull.hebtv.com/live/hebqcyy.m3u8': 'http://pic.qingting.fm/2021/0811/20210811064621.jpeg',  // 河北汽车音乐台
  'https://radio.pull.hebtv.com/live/hebshzx.m3u8': 'http://pic.qingting.fm/2017/0517/20170517052356.jpeg',  // 河北生活广播
  'https://radio.pull.hebtv.com/live/hebwy.m3u8': 'http://pic.qingting.fm/2018/1031/20181031103406.jpeg',  // 河北文艺广播
  'https://radio.pull.hebtv.com/live/hebzh.m3u8': 'http://pic.qingting.fm/sso/198/1628754080641_zdI8Dh_mC.png',  // 河北综合广播
  'https://rscdn.ajmide.com/r_2445/nglive_2445.m3u8': 'http://pic.qingting.fm/2018/0502/20180502105316.jpeg',  // 淮北综合广播
  'https://rscdn.ajmide.com/r_3161/nglive_3161.m3u8': 'https://upload-qn.ajmide.com/image/2023/08/25/5242295fcff296392a6be848c0c786c4.jpg@350w_1l',  // 火声电台
  'https://live-jlr.jlntv.cn/live/fm1019.m3u8': 'http://pic.qtfm.cn/2023/0607/20230607014518.jpeg!200',  // 吉林健康娱乐广播 老歌听不够，经典永流传
  'https://live-jlr.jlntv.cn/live/fm1038.m3u8': 'http://pic.qingting.fm/2017/0117/20170117092340.jpeg',  // 吉林交通广播
  'https://live-jlr.jlntv.cn/live/fm953.m3u8': 'http://pic.qingting.fm/2015/0630/2015063010030464.jpg',  // 吉林经济广播 老年频率
  'https://live-jlr.jlntv.cn/live/fm927.m3u8': 'http://pic.qtfm.cn/2021/0730/20210730064142.jpeg!200',  // 吉林音乐广播 东北亚音乐台
  'https://live-jlr.jlntv.cn/live/fm1001.m3u8': 'http://pic.qingting.fm/2017/0419/20170419085948.png',  // 吉林资讯广播
  'https://liveplay-srs.voc.com.cn/hls/broadcast/143_a544b7.m3u8': 'http://pic.qtfm.cn/2017/03/31/partner_e78b380c455146ff0c84cb2fa34365e5.jpg!200',  // 吉首综合广播飞扬101
  'https://p2hs.vzan.com/slowlive/389856315099073802/live.m3u8': 'https://imagev2.xmcdn.com/storages/74ce-audiofreehighqps/1F/40/GKwRIDoJjQ-GAABv8QKhzeUq.jpg!strip=1&quality=7&magick=webp&op_type=5&upload_type=cover&name=web_large&device_type=ios',  // 嘉善新闻综合广播
  'https://rscdn.ajmide.com/r_1348/nglive_1348.m3u8': 'https://upload-qn.ajmide.com/p/image/202011/07/200-mBRrTS7R4P1604679979382_638x638.jpg@350w_1l',  // 金华对农广播
  'https://rscdn.ajmide.com/r_1345/nglive_1345.m3u8': 'https://upload-qn.ajmide.com/p/image/202011/07/200-sBcxKMfdkb1604681041144_499x499.jpg@350w_1l',  // 金华交通音乐广播
  'https://rscdn.ajmide.com/r_1346/nglive_1346.m3u8': 'https://img-ossimg-qn.ajmide.com/program/29376-1GFp8Z_500x500.jpg@350w_1l',  // 金华综合广播
  'https://rscdn.ajmide.com/r_3836/nglive_3836.m3u8': 'https://upload-qn.ajmide.com/image/2025/11/16/39877617f904e358ed704d060833f9d3.jpg@350w_1l',  // 金融青年电台
  'https://play.kankanlive.com/live/1743389402991299.m3u8': 'https://nginx-jqs.xgsyun.com/jqs/site1/resource/tv/jqs/202601/04/428daf8a-9ef1-4f03-bd28-940940ad8452.jpg',  // 酒泉综合广播 FM101.5
  'https://rscdn.ajmide.com/r_3163/nglive_3163.m3u8': 'https://upload-qn.ajmide.com/image/2023/08/25/c7dc175071be333d4db95265809f868e.jpg@350w_1l',  // 雷声电台
  'https://rscdn.ajmide.com/r_2869/nglive_2869.m3u8': 'https://upload-qn.ajmide.com/p/image/202011/07/200-mB72TRYi6k1604678925011_599x599.jpg@350w_1l',  // 丽水交通音乐广播
  'https://rscdn.ajmide.com/r_2868/nglive_2868.m3u8': 'https://upload-qn.ajmide.com/p/image/202011/07/200-J2S2zyybz41604679031075_599x599.jpg@350w_1l',  // 丽水综合广播
  'https://livenew.lyg1.com/JTGB927/playlist.m3u8': 'http://pic.qingting.fm/2021/0714/20210714033025.jpeg',  // 连云港交通广播
  'https://rscdn.ajmide.com/r_2206/nglive_2206.m3u8': 'https://upload-qn.ajmide.com/p/image/202011/07/200-F8R6QPe8jN1604681117564_638x638.jpg@350w_1l',  // 连云港综合广播
  'https://rscdn.ajmide.com/r_1119/nglive_1119.m3u8': 'https://pic.qtfm.cn/2017/1107/20171107033015.jpeg',  // 辽宁都市广播
  'https://play.kankanlive.com/live/1733905755908367.m3u8': 'https://nginx-lxx.xgsyun.com/lxx/site1/resource/tv/lxx/202401/20/8714030b-e602-4201-9b8a-25857b06e935.jpg',  // 陇西综合广播
  'https://rscdn.ajmide.com/r_2212/nglive_2212.m3u8': 'https://upload-qn.ajmide.com/p/image/202011/07/200-DhPp4yeCpd1604681242366_638x638.jpg@350w_1l',  // 马鞍山交通音乐广播
  'https://rscdn.ajmide.com/r_139/nglive_139.m3u8': 'https://img-ossimg-qn.ajmide.com/program/1KtiDs.png@350w_1l',  // 马鞍山生活故事广播
  'https://rscdn.ajmide.com/r_138/nglive_138.m3u8': 'https://img-ossimg-qn.ajmide.com/program/1KtiDU.png@350w_1l',  // 马鞍山综合广播
  'https://rscdn.ajmide.com/r_3107/nglive_3107.m3u8': 'https://upload-qn.ajmide.com/image/2023/04/18/3e064254040ffd5cb6758b03517a704b.png@350w_1l',  // 美食电台
  'https://rscdn.ajmide.com/r_1614/nglive_1614.m3u8': 'https://upload-qn.ajmide.com/p/image/201808/10/25151-1DMWEJ_958x958.jpg@350w_1l',  // 闵行综合广播
  'https://rscdn.ajmide.com/r_3147/nglive_3147.m3u8': 'https://upload-qn.ajmide.com/image/2023/08/25/59bdf552a78be6e7bd04b1ce8792ada7.jpg@350w_1l',  // 莫扎特电台
  'https://rscdn.ajmide.com/r_3165/nglive_3165.m3u8': 'https://upload-qn.ajmide.com/image/2023/08/25/b7f98d1e3eb9b1f7d4db5921c49736d1.jpg@350w_1l',  // 鸟鸣电台
  'https://play.kankanlive.com/live/1694762955080949.m3u8': 'https://nginx-pls.xgsyun.com/pls/site1/resource/tv/pls/202309/15/63beda49-285c-4c5e-8b46-27e58b8e055d.jpg',  // 平凉交通广播
  'https://play.kankanlive.com/live/1750649719216047.m3u8': 'https://nginx-pls.xgsyun.com/pls/site1/resource/tv/pls/202309/15/2e0c1b37-12ed-438d-9ce0-b0fe287c5a32.jpg',  // 平凉综合广播
  'https://rscdn.ajmide.com/r_3131/nglive_3131.m3u8': 'https://upload-qn.ajmide.com/image/2023/08/04/e4cb2f99d964b31802c13e6e3d9d7284.jpg@350w_1l',  // 情感电台
  'https://play.kankanlive.com/live/1712564707088949.m3u8': 'https://nginx-qys.xgsyun.com/qys/site1/resource/tv/qys/202404/08/5ba7723f-ec26-43f7-a7d4-f878cda1a940.jpg',  // 庆阳新闻综合广播
  'https://rscdn.ajmide.com/r_1375/nglive_1375.m3u8': 'https://pic.qtfm.cn/2023/0725/20230725094329.jpeg',  // 衢州交通音乐广播 FM97.5
  'https://rscdn.ajmide.com/r_1374/nglive_1374.m3u8': 'https://pic.qtfm.cn/2023/0725/20230725094351.jpeg',  // 衢州综合广播 FM105.3
  'https://jwcdnqx.hebyun.com.cn/live/jiyunsanhe1/1500k/tzwj_video.m3u8': 'https://imagev2.xmcdn.com/group74/M09/3E/87/wKgO0l6NRGKBceUEAABNrvBsxk4107.png!strip=1&quality=7&magick=webp&op_type=5&upload_type=cover&name=web_large&device_type=ios',  // 三河综合广播
  'https://rscdn.ajmide.com/r_3171/nglive_3171.m3u8': 'https://upload-qn.ajmide.com/image/2023/08/30/907a2950076ede67771b6d6d017ab13e.jpeg@350w_1l',  // 上海纪实频道《文化中国》广播版
  'https://jwcdnqx.hebyun.com.cn/live/snrmgb01/1500k/tzwj_video.m3u8': 'http://pic.qtfm.cn/2023/0704/20230704044820.jpeg!200',  // 肃宁综合广播 FM93.3
  'https://rscdn.ajmide.com/r_2525/nglive_2525.m3u8': 'https://img-ossimg-qn.ajmide.com/program/1Kmop8.png@350w_1l',  // 宿州交通广播
  'https://jwcdnqx.hebyun.com.cn/live/xtjtyygb/1500k/tzwj_video.m3u8': 'http://pic.qtfm.cn/2022/0129/20220129110427.jpeg!200',  // 邢台交通音乐广播
  'https://jwcdnqx.hebyun.com.cn/live/wkx/1500k/tzwj_video.m3u8': 'http://pic.qtfm.cn/2023/0519/20230519010552.jpeg!200',  // 邢台经济生活广播
  'https://jwcdnqx.hebyun.com.cn/live/xinxingtaiRD/1500k/tzwj_video.m3u8': 'http://pic.qingting.fm/2023/0620/20230620091342.jpeg',  // 邢台综合广播
  'https://rscdn.ajmide.com/r_3143/nglive_3143.m3u8': 'http://pic.qtfm.cn/device/77b53413f0cb42388b7b90ffc8b48acb/1600852100658_5--ln3qaH.jpeg!200',  // 悬疑电台
  'https://rscdn.ajmide.com/r_3162/nglive_3162.m3u8': 'https://upload-qn.ajmide.com/image/2023/08/25/e5627dadd71ddc38154656da8d4c9c40.jpg@350w_1l',  // 雪声电台
  'https://srs.iyb983.cn/audio/FM983/index.m3u8': 'https://pic.qtfm.cn/2018/1016/20181016033024.jpeg',  // 延边汉语新闻综合广播
  'https://srs.iyb983.cn/audio/FM1059/index.m3u8': 'https://pic.qtfm.cn/2020/0405/20200405115103.jpeg',  // 延边交通文艺广播
  'https://rscdn.ajmide.com/r_3853/nglive_3853.m3u8': 'https://upload-qn.ajmide.com/image/2026/08/04/20b9553803592ca141f584049cbd7541.jpg@350w_1l',  // 阳光悦读智听电台
  'https://liveds-yc.newsyc.com/fmb/sd/live.m3u8': 'http://pic.qingting.fm/2018/1128/20181128155326321.jpg',  // 宜春交通音乐广播 FM87.9
  'https://liveds-yc.newsyc.com/fmmf/sd/live.m3u8': 'http://pic.qtfm.cn/2015/1019/20151019140857481.jpg!200',  // 宜春新闻综合广播 FM101.1
  'https://rscdn.ajmide.com/r_1284/nglive_1284.m3u8': 'https://img-ossimg-qn.ajmide.com/program/29888-1GLtWe_640x640.jpg@350w_1l',  // 银川都市经济广播
  'https://rscdn.ajmide.com/r_1199/nglive_1199.m3u8': 'https://img-ossimg-qn.ajmide.com/program/1FWGte.png@350w_1l',  // 银川交通音乐广播
  'https://rscdn.ajmide.com/r_1286/nglive_1286.m3u8': 'https://img-ossimg-qn.ajmide.com/program/1FWI43.png@350w_1l',  // 银川综合广播
  'https://play.kankanlive.com/live/1770863457995110.m3u8': 'https://nginx-ycx.xgsyun.com/ycx/site1/resource/tv/ycx/202508/19/53f9e87f-77c0-4f0e-99d8-6d86c5e736c8.jpg',  // 永昌综合广播FM106.2
  'https://rscdn.ajmide.com/r_2023/nglive_2023.m3u8': 'https://upload-qn.ajmide.com/image/2023/05/09/a9defeb22652b41d9d8cf84bb16241fe.jpg@350w_1l',  // 永宁电台 银川经典音乐广播
  'https://hplayer1.juyun.tv/camera/115986128.m3u8': 'http://pic.qtfm.cn/2015/0109/20150109030022583.jpg!200',  // 榆林生活资讯广播
  'https://rscdn.ajmide.com/r_3140/nglive_3140.m3u8': 'https://upload-qn.ajmide.com/image/2023/08/17/d6b19401eb38a4e6742a3e5df0b95195.png@350w_1l',  // 雨声电台
  'https://gbw.ynradio.cn/radio/jtgb.stream/playlist.m3u8': 'http://pic.qingting.fm/2015/0302/20150302154215601.png',  // 云南交通之声
  'https://gbw.ynradio.cn/radio/xwgb.stream/playlist.m3u8': 'http://pic.qingting.fm/2020/0404/20200404114731.jpeg',  // 云南新闻广播
  'https://gbw.ynradio.cn/radio/yygb.stream/playlist.m3u8': 'http://pic.qingting.fm/2020/0325/20200325122958.jpeg',  // 云南音乐广播
  'https://rscdn.ajmide.com/r_1806/nglive_1806.m3u8': 'https://upload-qn.ajmide.com/p/image/202109/15/340-MBThesm2ZR1631714270965_499x499.png@350w_1l',  // 张家口城市生活广播
  'https://rscdn.ajmide.com/r_2921/nglive_2921.m3u8': 'https://upload-qn.ajmide.com/p/image/202110/13/355-yhRNQB2JDt1634106673436_1077x1077.jpeg@350w_1l',  // 张家口综合广播
  'https://rscdn.ajmide.com/r_3142/nglive_3142.m3u8': 'https://upload-qn.ajmide.com/image/2024/10/30/592d0239a6c51f8b8d1e6012b3a4a47f.jpg@350w_1l',  // 长三角公共卫生网络电台
  'https://zjtv-wshls.homecdn.com/live/64524.m3u8': 'http://pic.qtfm.cn/2013/channel_logo/4605.jpg!200',  // 镇江文艺广播
  'https://zjtv-wshls.homecdn.com/live/64522.m3u8': 'http://pic.qtfm.cn/2012/0809/20120809031540810.jpg!200',  // 镇江综合广播
  'https://brtv-radiolive.rbc.cn/alive/fm1073.m3u8': 'https://pic.qtfm.cn/2015/0313/20150313190104234.jpg',  // BRTV北京城市广播
  'https://brtv-radiolive.rbc.cn/alive/fm1039.m3u8': 'https://pic.qtfm.cn/2019/0227/20190227023249.png',  // BRTV北京交通广播
  'https://brtv-radiolive.rbc.cn/alive/fm876.m3u8': 'https://pic.qtfm.cn/sso/198/1631520087008_cMpTFBNNx.jpeg',  // BRTV北京文艺广播
  'https://brtv-radiolive.rbc.cn/alive/fm945.m3u8': 'https://pic.qtfm.cn/2015/0514/2015051417385422.jpg',  // BRTV北京新闻广播
  'https://brtv-radiolive.rbc.cn/alive/fm974.m3u8': 'https://pic.qtfm.cn/2017/0424/20170424025444.jpeg',  // BRTV北京音乐广播
  'https://satellitepull.cnr.cn/live/wx32nmghlbehygb/playlist.m3u8': 'http://pic.qtfm.cn/device/dabb293bfc8542379134a60f2fea0848/1717397525012_l6IwMdQ7g.jpg!200',  // 呼伦贝尔汉语广播
  'https://rscdn.ajmide.com/r_2865/nglive_2865.m3u8': 'https://img-ossimg-qn.ajmide.com/program/1JTNix.png@350w_1l',  // 中国交通广播甘肃
  'https://rscdn.ajmide.com/r_2919/nglive_2919.m3u8': 'https://upload-qn.ajmide.com/p/image/202109/16/340-8CincjdD8r1631802015104_638x638.png@350w_1l',  // 中国交通广播长三角
  'https://satellitepull.cnr.cn/live/wxahxxgb/playlist.m3u8': 'https://pic.qtfm.cn/2023/0209/20230209105349.jpeg',  // 安徽综合广播
  'https://satellitepull.cnr.cn/live/wxahjjgb/playlist.m3u8': 'https://pic.qtfm.cn/2020/0405/20200405123733.png',  // 安徽经济广播
  'https://satellitepull.cnr.cn/live/wxahyygb/playlist.m3u8': 'https://pic.qtfm.cn/2015/0209/20150209212414954.jpg',  // 安徽音乐广播
  'https://satellitepull.cnr.cn/live/wxahxqgb/playlist.m3u8': 'https://pic.qtfm.cn/2022/0607/20220607105040.jpeg',  // 安徽戏曲广播
  'https://satellitepull.cnr.cn/live/wxahlygb/playlist.m3u8': 'http://pic.qtfm.cn/device/7ba7d897a22341dfbe0f6133f14aadbb/1627542848397_Jf_NIqGIB.png!200',  // 安徽旅游广播
  'https://satellitepull.cnr.cn/live/wxahncgb/playlist.m3u8': 'https://pic.qtfm.cn/2018/0108/20180108015724.png',  // 安徽农村广播
  'https://satellitepull.cnr.cn/live/wxahxspsgb/playlist.m3u8': 'https://pic.qtfm.cn/2023/0103/20230103030203.jpeg',  // 安徽老年广播
  'https://satellitepull.cnr.cn/live/wxxjxwgb/playlist.m3u8': 'http://pic.qingting.fm/2020/0217/20200217122305.png',  // 新疆汉语新闻广播
  'https://satellitepull.cnr.cn/live/wxbjxwgb/playlist.m3u8': 'https://pic.qtfm.cn/2015/0514/2015051417385422.jpg',  // 北京新闻广播
  'https://satellitepull.cnr.cn/live/wx32nmgjtgb/playlist.m3u8': 'https://pic.qtfm.cn/2020/0305/20200305053951.jpeg',  // 内蒙古交通广播
  'https://satellitepull.cnr.cn/live/wx32nmgyygb/playlist.m3u8': 'https://pic.qtfm.cn/2016/0623/20160623160646692.png',  // 内蒙古音乐广播
  'https://satellitepull.cnr.cn/live/wx32hljjtgb/playlist.m3u8': 'https://pic.qtfm.cn/2021/1231/20211231014716.jpeg',  // 黑龙江交通广播
  'https://satellitepull.cnr.cn/live/wx32jsgsgb/playlist.m3u8': 'http://pic.qingting.fm/2016/1214/20161214124757.jpeg',  // 江苏故事广播
  'https://satellitepull.cnr.cn/live/wx32jswygb/playlist.m3u8': 'http://pic.qingting.fm/sso/198/1631521144242_HWTDZPFeW.jpeg',  // 江苏文艺广播
  'https://l.cztvcloud.com/channels/lantian/SXlongquanaud/128k.m3u8': 'http://pic.qtfm.cn/2015/0828/20150828162238533.jpg!200',  // 龙泉广播
  'https://satellitepull.cnr.cn/live/wxsdjjgb/playlist.m3u8': 'http://pic.qingting.fm/2017/0113/20170113053011.jpeg',  // 山东经济广播
  'https://satellitepull.cnr.cn/live/wx32hunjtgb/playlist.m3u8': 'http://pic.qingting.fm/2016/0415/20160415120156858.png',  // 湖南交通广播
  'https://satellitepull.cnr.cn/live/wx32hunyygb/playlist.m3u8': 'http://pic.qingting.fm/2021/0809/20210809021518.png',  // 湖南音乐广播
  'https://satellitepull.cnr.cn/live/wx32gzyygb/playlist.m3u8': 'https://pic.qtfm.cn/2020/0310/20200310111901.jpeg',  // 贵州音乐广播
  'https://satellitepull.cnr.cn/live/wxynjtgb/playlist.m3u8': 'http://pic.qingting.fm/2015/0302/20150302154215601.png',  // 云南交通广播
  'https://satellitepull.cnr.cn/live/wxnxyygb/playlist.m3u8': 'http://pic.qingting.fm/2023/0424/20230424033746.jpeg',  // 宁夏音乐广播
  'https://lzlive.vojs.cn/5Fo8mMX/92/live.m3u8': 'http://www.vojs.cn/favicon.ico',  // 江苏新闻广播
  'https://lzlive.vojs.cn/Hd2hIgM/92/live.m3u8': 'http://pic.qingting.fm/2019/0305/20190305093341.jpeg',  // 江苏金陵之声
  'https://lzlive.vojs.cn/caijing/92/live.m3u8': 'http://www.vojs.cn/favicon.ico',  // 江苏财经广播 FM90.9
  'https://lzlive.vojs.cn/EWpb5Ov/92/live.m3u8': 'http://pic.qingting.fm/sso/198/1631521451361_iEP4i0OjW.jpeg',  // 江苏健康广播
  'http://hls.njgb.com/live_hls/4/playlist.m3u8': 'http://pic.qingting.fm/2015/1223/20151223210750357.jpg',  // 南京音乐广播 FM105.8
  'http://stream3.huaihai.tv/aac_gbfm93/playlist.m3u8': 'http://pic.qingting.fm/2012/0611/20120611051726586.jpg',  // 徐州新闻广播 FM93
  'http://stream3.huaihai.tv/aac_gbfm103/playlist.m3u8': 'http://pic.qingting.fm/2024/0315/20240315020104.jpeg',  // 徐州交通广播 FM103.3
  'http://stream3.huaihai.tv/aac_gbFM916/playlist.m3u8': 'http://pic.qingting.fm/2023/0415/20230415115800.png',  // 徐州经济生活广播 FM91.6
  'http://stream3.huaihai.tv/aac_gbfm105/playlist.m3u8': 'http://pic.qtfm.cn/2014/0529/20140529013145376.jpg!200',  // 徐州电台 FM105
  'https://rthkradio1-live.akamaized.net/hls/live/2035313/radio1/index_64_a.m3u8': 'https://images.weserv.nl/?url=webstatic.rthk.hk/img/radio_icon/Player_Logo/R1_cNam_01.svg&w=128&output=png',  // 香港电台第一台
  'https://rthkradio2-live.akamaized.net/hls/live/2040078/radio2/index_64_a.m3u8': 'https://images.weserv.nl/?url=webstatic.rthk.hk/img/radio_icon/Player_Logo/R2_cNam_01.svg&w=128&output=png',  // 香港电台第二台
  'https://rthkradio3-live.akamaized.net/hls/live/2040079/radio3/index_64_a.m3u8': 'https://images.weserv.nl/?url=webstatic.rthk.hk/img/radio_icon/Player_Logo/R3_cNam_01.svg&w=128&output=png',  // 香港电台第三台
  'https://rthkradio4-live.akamaized.net/hls/live/2040080/radio4/index_64_a.m3u8': 'https://images.weserv.nl/?url=webstatic.rthk.hk/img/radio_icon/Player_Logo/R4_cNam_01.svg&w=128&output=png',  // 香港电台第四台
  'https://rthkradio5-live.akamaized.net/hls/live/2040081/radio5/index_64_a.m3u8': 'https://images.weserv.nl/?url=webstatic.rthk.hk/img/radio_icon/Player_Logo/R5_cNam_01.svg&w=128&output=png',  // 香港电台第五台
  'https://rthkradiocnrhk-live.akamaized.net/hls/live/2046111/radiocnrhk/index_64_a.m3u8': 'https://ytmedia.radio.cn/CCYT/202306/12/18/1E202306121836.jpg',  // 香港电台第六台
  'https://rthkradiopth-live.akamaized.net/hls/live/2040082/radiopth/index_64_a.m3u8': 'https://sao.fm/wp-content/uploads/20220923022632737.jpg',  // 香港电台第七台
  'https://rthkradiocmgrgb-live.akamaized.net/hls/live/2046112/radiocmgrgb/index_64_a.m3u8': 'https://ytmedia.radio.cn/CCYT/202306/12/18/zmco8RqfK6wcZu7BZCv2023061218737.jpg',  // 香港电台第八台
  'https://1716664847.rsc.cdn77.org/1716664847/tracks-a1/mono.ts.m3u8': 'https://sao.fm/wp-content/uploads/20220401142443934-150x150.jpeg',  // 香港新城财经台
  'https://1603884249.rsc.cdn77.org/1603884249/index.m3u8': 'https://sao.fm/wp-content/uploads/20220401142443934-150x150.jpeg',  // 香港新城知讯台
  'https://1946218710.rsc.cdn77.org/1946218710/index.m3u8': 'https://sao.fm/wp-content/uploads/20220401142443934-150x150.jpeg',  // 香港新城采讯台
  'https://macaofm995.com/hls1/fm995.m3u8': 'https://images.weserv.nl/?url=mfm995.com/wp-content/uploads/2022/09/cropped-icon20220930_1.png&w=128&output=png',  // 澳门绿邨电台
  'https://n03.rcs.revma.com/78fm9wyy2tzuv': 'https://www.bcc.com.tw/images/lg1.jpg',  // 台湾中广新闻网
  'https://n03.rcs.revma.com/aw9uqyxy2tzuv': 'https://www.bcc.com.tw/images/lg2.jpg',  // 台湾中广流行网
  'https://n03.rcs.revma.com/ndk05tyy2tzuv': 'https://www.bcc.com.tw/images/lg3.jpg',  // 台湾中广音乐网
  'https://n10.rcs.revma.com/em90w4aeewzuv': 'https://images.myradio.com.tw/images/A0501.jpg',  // 台湾飞碟联播网
  'https://n17a-eu.rcs.revma.com/pntx1639ntzuv': 'https://zuiai.tv/zb_users/upload/2023/9/2023091347046997.jpg',  // 台湾九八新闻台
  'https://n27a-eu.rcs.revma.com/nkdfurztxp3vv': 'https://cdn-radiotime-logos.tunein.com/s7198q.png',  // 台湾ICRT
  'https://n13.rcs.revma.com/pet2dvug1bkvv': 'https://cdn.radoxo.com/images/taiwan/fm-94-3.webp',  // 台湾高雄广播电台
  'https://n10.rcs.revma.com/q2m07dc59duvv': 'https://cdn.radoxo.com/images/taiwan/best-98-3.webp',  // 台湾高雄港都广播
  'https://n13.rcs.revma.com/xpgtqc74hv8uv': 'https://www.asiafm.com.tw/wp-content/uploads/2021/07/asia_logo1.gif',  // 台湾亚洲电台
  'https://flv.ccdntech.com/live/_definst_/mp4:vod117_Live/live1/playlist.m3u8': 'https://www.csbc.com.tw/wp-content/uploads/2019/12/cropped-6044e1b77e91b4fe89b435-2-180x180.png',  // 台湾正声广播
  'https://streamipcfapp.akamaized.net/live2/_definst_/fm963/playlist.m3u8': 'https://cdn.radoxo.com/images/taiwan/alian-963.webp',  // 台湾Alian原住民族广播
}
