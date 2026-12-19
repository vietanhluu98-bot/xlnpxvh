/* Cấu hình bảng ghi thông số XLN, lấy từ 6 file Excel BGTS (DCS và tại chỗ). Sửa ở đây nếu biểu mẫu thay đổi. */
'use strict';
const BGTS = [
{
"id": "THO_DCS",
"sys": "Nước thô",
"where": "DCS",
"title": "Bảng ghi thông số hệ thống nước thô tại DCS",
"secs": [
{
"name": "Hệ thống lắng",
"items": [
{
"id": "THO_DCS_1",
"name": "Lưu lượng nước vào bể lắng",
"kks": "00GBD10CF101",
"lim": "700",
"unit": "m³/h"
},
{
"id": "THO_DCS_2",
"name": "PH vào bể lắng",
"kks": "00GBD10CQ101",
"lim": "8",
"unit": "pH"
}
]
},
{
"name": "Bể sau lắng (00GBK10BB001)",
"items": [
{
"id": "THO_DCS_3",
"name": "Mực nước bể sau lắng",
"kks": "00GBK10CL101A/B",
"lim": "4800",
"unit": "mm"
}
]
},
{
"name": "Bơm cấp cho bộ lọc áp lực (00GBK31AP001/00GBK32AP001)",
"items": [
{
"id": "THO_DCS_4",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GBK31CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THO_DCS_5",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GBK31CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THO_DCS_6",
"name": "Nhiệt độ động cơ bơm A",
"kks": "00GKB31CT101",
"lim": "50",
"unit": "°C"
},
{
"id": "THO_DCS_7",
"name": "Nhiệt độ động cơ bơm B",
"kks": "00GKB32CT101",
"lim": "50",
"unit": "°C"
},
{
"id": "THO_DCS_8",
"name": "Lưu lượng đầu vào bộ lọc áp lực",
"kks": "00GBB31CF101",
"lim": "220",
"unit": "m³/h"
}
]
},
{
"name": "Bơm nước rửa ngược cho bộ lọc áp lực (00GBB11AP001/ 00GBB12AP001)",
"items": [
{
"id": "THO_DCS_9",
"name": "Chênh áp lọc thô đầu vào bơm nước rửa ngược cho bộ áp lực A",
"kks": "00GBB11CP152",
"lim": "0.5",
"unit": "Bar"
},
{
"id": "THO_DCS_10",
"name": "Chênh áp lọc thô đầu vào bơm nước rửa ngược cho bộ áp lực B",
"kks": "00GBB12CP152",
"lim": "0.5",
"unit": "Bar"
},
{
"id": "THO_DCS_11",
"name": "Lưu lượng rửa ngược cho bộ lọc áp lực",
"kks": "00GBB11CF102",
"lim": "258",
"unit": "m³/h"
}
]
},
{
"name": "Bộ lọc áp lực (00GBB11AT001/00GBB12AT001)",
"items": [
{
"id": "THO_DCS_12",
"name": "Chênh áp 2 đầu bộ lọc áp lực A",
"kks": "00GBB11CP151",
"lim": "0.8",
"unit": "Bar"
},
{
"id": "THO_DCS_13",
"name": "Chênh áp 2 đầu bộ lọc áp lực B",
"kks": "00GBB12CP151",
"lim": "0.8",
"unit": "Bar"
},
{
"id": "THO_DCS_14",
"name": "Độ đục đầu ra bộ lọc áp lực",
"kks": "00GBB11CQ101",
"lim": "0.5",
"unit": "NTU"
}
]
},
{
"name": "Bồn service (00GBL11BB001/00GBL12BB001)",
"items": [
{
"id": "THO_DCS_15",
"name": "Mức bồn service A",
"kks": "00GBL11CL101",
"lim": "15820",
"unit": "mm"
},
{
"id": "THO_DCS_16",
"name": "Mức bồn service B",
"kks": "00GBL12CL102",
"lim": "15820",
"unit": "mm"
}
]
},
{
"name": "Bơm cấp nước sinh hoạt (00GKD11AP001/00GKD12AP001)",
"items": [
{
"id": "THO_DCS_17",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GKD11CP151",
"lim": "0.5",
"unit": "Bar"
},
{
"id": "THO_DCS_18",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GKD12CP151",
"lim": "0.5",
"unit": "Bar"
}
]
},
{
"name": "Tháp lọc than hoạt tính cho nước sinh hoạt (00GKD11AT001)",
"items": [
{
"id": "THO_DCS_19",
"name": "Lưu lượng đầu vào tháp lọc than hoạt tính",
"kks": "00GKD11CF101",
"lim": "8.8",
"unit": "m³/h"
},
{
"id": "THO_DCS_20",
"name": "Chênh áp 2 đầu bộ lọc than hoạt tính cho nước sinh hoạt",
"kks": "00GKD11CP152",
"lim": "0.8",
"unit": "Bar"
}
]
},
{
"name": "Bồn sinh hoạt (00GKB10BB001)",
"items": [
{
"id": "THO_DCS_21",
"name": "Mức bồn sinh hoạt",
"kks": "00GKB10CL101",
"lim": "7250",
"unit": "mm"
},
{
"id": "THO_DCS_22",
"name": "Nồng độ Cl nước sinh hoạt",
"kks": "00GKD11CQ101",
"lim": "1",
"unit": "ppm"
}
]
},
{
"name": "Bồn định lượng NaOCl cho sinh hoạt (00GKX20BB001)",
"items": [
{
"id": "THO_DCS_23",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GKX20CL101",
"lim": "850",
"unit": "mm"
},
{
"id": "THO_DCS_24",
"name": "Stroke bơm định lượng A",
"kks": "00GKX21AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THO_DCS_25",
"name": "Stroke bơm định lượng B",
"kks": "00GKX22AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng NaOCl cho bể lắng (00GBN40BB001)",
"items": [
{
"id": "THO_DCS_26",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GBN40CL101",
"lim": "1200",
"unit": "mm"
},
{
"id": "THO_DCS_27",
"name": "Stroke bơm định lượng A",
"kks": "00GBN41AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THO_DCS_28",
"name": "Stroke bơm định lượng B",
"kks": "00GBN42AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng caustic (00GBN30BB001)",
"items": [
{
"id": "THO_DCS_29",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GBN30CL101",
"lim": "1650",
"unit": "mm"
},
{
"id": "THO_DCS_30",
"name": "Stroke bơm định lượng A",
"kks": "00GBN31AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THO_DCS_31",
"name": "Stroke bơm định lượng B",
"kks": "00GBN32AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Hệ thống định lượng A-polymer (00GBN20BB001)",
"items": [
{
"id": "THO_DCS_32",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GBN20CL101",
"lim": "1250",
"unit": "mm"
},
{
"id": "THO_DCS_33",
"name": "Stroke bơm định lượng A",
"kks": "00GBN21AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THO_DCS_34",
"name": "Stroke bơm định lượng B",
"kks": "00GBN22AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Hệ thống định lượng alum (00GBN10BB001)",
"items": [
{
"id": "THO_DCS_35",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GBN10CL101",
"lim": "1200",
"unit": "mm"
},
{
"id": "THO_DCS_36",
"name": "Stroke bơm định lượng A",
"kks": "00GBN11AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THO_DCS_37",
"name": "Stroke bơm định lượng B",
"kks": "00GBN12AP001",
"lim": "100",
"unit": "%"
}
]
}
]
},
{
"id": "THO_LOC",
"sys": "Nước thô",
"where": "Tại chỗ",
"title": "Bảng ghi thông số hệ thống nước thô tại chỗ",
"secs": [
{
"name": "Bồn nước thô (00GAD11BB001/00GAD12BB001/00GAD13BB001)",
"items": [
{
"id": "THO_LOC_1",
"name": "Mức bồn nước thô A",
"kks": "00GAD11CL101A/00GAD11CL101B",
"lim": "15500",
"unit": "mm"
},
{
"id": "THO_LOC_2",
"name": "Mức bồn nước thô B",
"kks": "00GAD12CL101A/00GAD12CL101B",
"lim": "15500",
"unit": "mm"
},
{
"id": "THO_LOC_3",
"name": "Mức bồn nước thô C",
"kks": "00GAD13CL101A/00GAD13CL101B",
"lim": "15500",
"unit": "mm"
},
{
"id": "THO_LOC_4",
"name": "Lưu lượng nước vào bồn",
"kks": "00GAC00CF101",
"lim": "500-1000",
"unit": "m³/h"
},
{
"id": "THO_LOC_5",
"name": "Áp suất đường ống đầu vào bồn",
"kks": "00GAC00CP101",
"lim": "1.5",
"unit": "Bar"
},
{
"id": "THO_LOC_6",
"name": "Chênh áp lọc thô đầu vào",
"kks": "00GAC00CP151",
"lim": "0.1",
"unit": "Bar"
}
]
},
{
"name": "Bơm cấp nước thô (00GAF11AP001/00GAF12AP001/00GAF13AP001)",
"items": [
{
"id": "THO_LOC_7",
"name": "Áp suất đầu thoát bơm cấp nước thô A",
"kks": "00GAC21CP502",
"lim": "4.5",
"unit": "Bar"
},
{
"id": "THO_LOC_8",
"name": "Áp suất đầu thoát bơm cấp nước thô B",
"kks": "00GAC22CP502",
"lim": "4.5",
"unit": "Bar"
},
{
"id": "THO_LOC_9",
"name": "Áp suất đầu thoát bơm cấp nước thô C",
"kks": "00GAC23CP502",
"lim": "4.5",
"unit": "Bar"
},
{
"id": "THO_LOC_10",
"name": "Chênh áp lọc thô đầu vào bơm cấp nước thô A",
"kks": "00GAC21CP151",
"lim": "0.1",
"unit": "Bar"
},
{
"id": "THO_LOC_11",
"name": "Chênh áp lọc thô đầu vào bơm cấp nước thô B",
"kks": "00GAC22CP151",
"lim": "0.1",
"unit": "Bar"
},
{
"id": "THO_LOC_12",
"name": "Chênh áp lọc thô đầu vào bơm cấp nước thô C",
"kks": "00GAC23CP151",
"lim": "0.1",
"unit": "Bar"
}
]
},
{
"name": "Hệ thống lắng",
"items": [
{
"id": "THO_LOC_13",
"name": "Lưu lượng nước vào bể lắng",
"kks": "00GBD10CF101",
"lim": "700",
"unit": "m³/h"
},
{
"id": "THO_LOC_14",
"name": "PH vào bể lắng",
"kks": "00GBD10CQ101",
"lim": "8",
"unit": "pH"
}
]
},
{
"name": "Bơm chuyển bùn bể lắng (00GBS11AP001/00GBS12AP001)",
"items": [
{
"id": "THO_LOC_15",
"name": "Áp suất đầu thoát bơm bùn A",
"kks": "00GBS11CP502",
"lim": "1.5",
"unit": "Bar"
},
{
"id": "THO_LOC_16",
"name": "Áp suất đầu thoát bơm bùn B",
"kks": "00GBS12CP502",
"lim": "1.5",
"unit": "Bar"
}
]
},
{
"name": "Bể sau lắng (00GBK10BB001)",
"items": [
{
"id": "THO_LOC_17",
"name": "Mực nước bể sau lắng",
"kks": "00GBK10CL101A/B",
"lim": "4800",
"unit": "mm"
}
]
},
{
"name": "Bơm cấp cho bộ lọc áp lực (00GBK31AP001/00GBK32AP001)",
"items": [
{
"id": "THO_LOC_18",
"name": "Áp suất đầu thoát bơm cấp lọc áp lực A",
"kks": "00GBK31CP502",
"lim": "5",
"unit": "Bar"
},
{
"id": "THO_LOC_19",
"name": "Áp suất đầu thoát bơm cấp lọc áp lực B",
"kks": "00GBK32CP502",
"lim": "5",
"unit": "Bar"
},
{
"id": "THO_LOC_20",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GBK31CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THO_LOC_21",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GBK31CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THO_LOC_22",
"name": "Nhiệt độ động cơ bơm A",
"kks": "00GKB31CT101",
"lim": "50",
"unit": "°C"
},
{
"id": "THO_LOC_23",
"name": "Nhiệt độ động cơ bơm B",
"kks": "00GKB32CT101",
"lim": "50",
"unit": "°C"
},
{
"id": "THO_LOC_24",
"name": "Lưu lượng đầu vào bộ lọc áp lực",
"kks": "00GBB31CF101",
"lim": "220",
"unit": "m³/h"
}
]
},
{
"name": "Bơm nước rửa ngược cho bộ lọc áp lực (00GBB11AP001/ 00GBB12AP001)",
"items": [
{
"id": "THO_LOC_25",
"name": "Áp suất đầu thoát bơm nước rửa ngược cho bộ áp lực A",
"kks": "00GBB11CP504",
"lim": "2.5",
"unit": "Bar"
},
{
"id": "THO_LOC_26",
"name": "Áp suất đầu thoát bơm nước rửa ngược cho bộ áp lực B",
"kks": "00GBB12CP504",
"lim": "2.5",
"unit": "Bar"
},
{
"id": "THO_LOC_27",
"name": "Lưu lượng rửa ngược cho bộ lọc áp lực",
"kks": "00GBB11CF102",
"lim": "258",
"unit": "M3/H"
}
]
},
{
"name": "Bộ lọc áp lực (00GBB11AT001/00GBB12AT001)",
"items": [
{
"id": "THO_LOC_28",
"name": "Chênh áp 2 đầu bộ lọc áp lực A",
"kks": "00GBB11CP151",
"lim": "0.8",
"unit": "Bar"
},
{
"id": "THO_LOC_29",
"name": "Chênh áp 2 đầu bộ lọc áp lực B",
"kks": "00GBB12CP151",
"lim": "0.8",
"unit": "Bar"
},
{
"id": "THO_LOC_30",
"name": "Độ đục đầu ra bộ lọc áp lực",
"kks": "00GBB11CQ101",
"lim": "0.5",
"unit": "NTU"
}
]
},
{
"name": "Quạt sục khí rửa ngược cho tháp lọc áp lực (00GBB11AN001/00GBB12AN001)",
"items": [
{
"id": "THO_LOC_31",
"name": "Áp suất đầu thoát quạt sục khí A",
"kks": "00GBB11CP505",
"lim": "0.6",
"unit": "Bar"
},
{
"id": "THO_LOC_32",
"name": "Áp suất đầu thoát quạt sục khí B",
"kks": "00GBB12CP505",
"lim": "0.6",
"unit": "Bar"
}
]
},
{
"name": "Bồn service (00GBL11BB001/00GBL12BB001)",
"items": [
{
"id": "THO_LOC_33",
"name": "Mức bồn service A",
"kks": "00GBL11CL101",
"lim": "15820",
"unit": "mm"
},
{
"id": "THO_LOC_34",
"name": "Mức bồn service B",
"kks": "00GBL12CL102",
"lim": "15820",
"unit": "mm"
}
]
},
{
"name": "Bơm cấp nước sinh hoạt (00GKD11AP001/00GKD12AP001)",
"items": [
{
"id": "THO_LOC_35",
"name": "Áp suất đầu thoát bơm cấp nước sinh hoạt A",
"kks": "00GKD11CP502",
"lim": "4.5",
"unit": "Bar"
},
{
"id": "THO_LOC_36",
"name": "Áp suất đầu thoát bơm cấp nước sinh hoạt B",
"kks": "00GKD12CP502",
"lim": "4.5",
"unit": "Bar"
}
]
},
{
"name": "Tháp lọc than hoạt tính cho nước sinh hoạt (00GKD11AT001)",
"items": [
{
"id": "THO_LOC_37",
"name": "Lưu lượng đầu vào tháp lọc than hoạt tính",
"kks": "00GKD11CF101",
"lim": "8.8",
"unit": "m³/h"
},
{
"id": "THO_LOC_38",
"name": "Chênh áp 2 đầu bộ lọc than hoạt tính cho nước sinh hoạt",
"kks": "00GKD11CP152",
"lim": "0.8",
"unit": "Bar"
}
]
},
{
"name": "Bồn sinh hoạt (00GKB10BB001)",
"items": [
{
"id": "THO_LOC_39",
"name": "Mức bồn sinh hoạt",
"kks": "00GKB10CL101",
"lim": "7250",
"unit": "mm"
},
{
"id": "THO_LOC_40",
"name": "Nồng độ Cl nước sinh hoạt",
"kks": "00GKD11CQ101",
"lim": "1",
"unit": "ppm"
}
]
},
{
"name": "Bồn định lượng NaOCl cho sinh hoạt (00GKX20BB001)",
"items": [
{
"id": "THO_LOC_41",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GKX20CL101",
"lim": "850",
"unit": "mm"
},
{
"id": "THO_LOC_42",
"name": "Mức bồn thanh đo mức",
"kks": "00GKX20CL501",
"lim": "800",
"unit": "mm"
},
{
"id": "THO_LOC_43",
"name": "Stroke bơm định lượng A",
"kks": "00GKX21AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THO_LOC_44",
"name": "Stroke bơm định lượng B",
"kks": "00GKX22AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng NaOCl cho bể lắng (00GBN40BB001)",
"items": [
{
"id": "THO_LOC_45",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GBN40CL101",
"lim": "1200",
"unit": "mm"
},
{
"id": "THO_LOC_46",
"name": "Mức bồn thanh đo mức",
"kks": "00GBN40CL501",
"lim": "1300",
"unit": "mm"
},
{
"id": "THO_LOC_47",
"name": "Stroke bơm định lượng A",
"kks": "00GBN41AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THO_LOC_48",
"name": "Stroke bơm định lượng B",
"kks": "00GBN42AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng caustic (00GBN30BB001)",
"items": [
{
"id": "THO_LOC_49",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GBN30CL101",
"lim": "1650",
"unit": "mm"
},
{
"id": "THO_LOC_50",
"name": "Mức bồn thanh đo mức",
"kks": "00GBN30CL501",
"lim": "1800",
"unit": "mm"
},
{
"id": "THO_LOC_51",
"name": "Stroke bơm định lượng A",
"kks": "00GBN31AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THO_LOC_52",
"name": "Stroke bơm định lượng B",
"kks": "00GBN32AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Hệ thống định lượng A-polymer (00GBN20BB001)",
"items": [
{
"id": "THO_LOC_53",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GBN20CL101",
"lim": "1250",
"unit": "mm"
},
{
"id": "THO_LOC_54",
"name": "Mức bồn thanh đo mức",
"kks": "00GBN20CL501",
"lim": "900",
"unit": "mm"
},
{
"id": "THO_LOC_55",
"name": "Stroke bơm định lượng A",
"kks": "00GBN21AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THO_LOC_56",
"name": "Stroke bơm định lượng B",
"kks": "00GBN22AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Hệ thống định lượng alum (00GBN10BB001)",
"items": [
{
"id": "THO_LOC_57",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GBN10CL101",
"lim": "1200",
"unit": "mm"
},
{
"id": "THO_LOC_58",
"name": "Mức bồn thanh đo mức",
"kks": "00GBN10CL501",
"lim": "850",
"unit": "mm"
},
{
"id": "THO_LOC_59",
"name": "Stroke bơm định lượng A",
"kks": "00GBN11AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THO_LOC_60",
"name": "Stroke bơm định lượng B",
"kks": "00GBN12AP001",
"lim": "100",
"unit": "%"
}
]
}
]
},
{
"id": "DEMI_DCS",
"sys": "Nước khử khoáng",
"where": "DCS",
"title": "Bảng ghi thông số hệ thống nước khử khoáng tại DCS",
"secs": [
{
"name": "Lọc than hoạt tính",
"items": [
{
"id": "DEMI_DCS_1",
"name": "Lưu lượng đầu vào lọc than hoạt tính A",
"kks": "00GCB11CF101",
"lim": "100",
"unit": "m³/h"
},
{
"id": "DEMI_DCS_2",
"name": "Chênh áp lọc than hoạt tính A",
"kks": "00GCB11CP151",
"lim": "0.8",
"unit": "Bar"
},
{
"id": "DEMI_DCS_3",
"name": "Lưu lượng đầu vào lọc than hoạt tính B",
"kks": "00GCB12CF101",
"lim": "100",
"unit": "m³/h"
},
{
"id": "DEMI_DCS_4",
"name": "Chênh áp lọc than hoạt tính B",
"kks": "00GCB12CP151",
"lim": "0.8",
"unit": "Bar"
}
]
},
{
"name": "Lọc cation",
"items": [
{
"id": "DEMI_DCS_5",
"name": "Chênh áp bẩy hạt nhựa lọc cation A",
"kks": "00GCF11CP151",
"lim": "H = 0,8",
"unit": "Bar"
},
{
"id": "DEMI_DCS_6",
"name": "Nồng độ Na đầu ra lọc cation A",
"kks": "00GCF11CQ101A",
"lim": "≤ 0.053",
"unit": "ppm"
},
{
"id": "DEMI_DCS_7",
"name": "Chênh áp bẩy hạt nhựa lọc cation B",
"kks": "00GCF12CP151",
"lim": "H = 0,8",
"unit": "Bar"
},
{
"id": "DEMI_DCS_8",
"name": "Nồng độ Na đầu ra lọc cation B",
"kks": "00GCF11CQ101B",
"lim": "≤ 0.053",
"unit": "ppm"
}
]
},
{
"name": "Tháp khử khí",
"items": [
{
"id": "DEMI_DCS_9",
"name": "Mức bồn tháp khử khí A",
"kks": "00GCF21CL101A",
"lim": "HH = 1200 LL = 200",
"unit": "mm"
},
{
"id": "DEMI_DCS_10",
"name": "Mức bồn tháp khử khí A",
"kks": "00GCF21CL101B",
"lim": "HH = 1200 LL = 200",
"unit": "mm"
},
{
"id": "DEMI_DCS_11",
"name": "Mức bồn tháp khử khí B",
"kks": "00GCF22CL101A",
"lim": "HH = 1200 LL = 200",
"unit": "mm"
},
{
"id": "DEMI_DCS_12",
"name": "Mức bồn tháp khử khí B",
"kks": "00GCF22CL101B",
"lim": "HH = 1200 LL = 200",
"unit": "mm"
}
]
},
{
"name": "Bơm cấp nước khử khí",
"items": [
{
"id": "DEMI_DCS_13",
"name": "Chênh áp lọc đầu hút bơm nước khử khí A",
"kks": "00GCK21CP151",
"lim": "H = 0,3",
"unit": "Bar"
},
{
"id": "DEMI_DCS_14",
"name": "Chênh áp lọc đầu hút bơm nước khử khí B",
"kks": "00GCK22CP151",
"lim": "H = 0,3",
"unit": "Bar"
},
{
"id": "DEMI_DCS_15",
"name": "Chênh áp lọc đầu hút bơm nước khử khí C",
"kks": "00GCK23CP151",
"lim": "H = 0,3",
"unit": "Bar"
},
{
"id": "DEMI_DCS_16",
"name": "Chênh áp lọc đầu hút bơm nước khử khí D",
"kks": "00GCK24CP151",
"lim": "H = 0,3",
"unit": "Bar"
}
]
},
{
"name": "Lọc anion",
"items": [
{
"id": "DEMI_DCS_17",
"name": "Lưu lượng đầu vào lọc anion A",
"kks": "00GCF31CF101",
"lim": "L = 80",
"unit": "m³/h"
},
{
"id": "DEMI_DCS_18",
"name": "Độ dẩn đầu ra anion A",
"kks": "00GCF31CQ101",
"lim": "≤ 0.57",
"unit": "μS/cm"
},
{
"id": "DEMI_DCS_19",
"name": "Nồng độ Na đầu ra lọc anion A",
"kks": "00GCF31CQ103A",
"lim": "≤ 0.2",
"unit": "ppm"
},
{
"id": "DEMI_DCS_20",
"name": "Chênh áp bẩy nhựa anion A",
"kks": "00GCF31CP151",
"lim": "H = 0,8",
"unit": "Bar"
},
{
"id": "DEMI_DCS_21",
"name": "Lưu lượng đầu vào lọc anion B",
"kks": "00GCF32CF101",
"lim": "L = 80",
"unit": "m³/h"
},
{
"id": "DEMI_DCS_22",
"name": "Độ dẩn đầu ra anion B",
"kks": "00GCF32CQ101",
"lim": "≤ 0.57",
"unit": "μS/cm"
},
{
"id": "DEMI_DCS_23",
"name": "Nồng độ Na đầu ra lọc anion B",
"kks": "00GCF31CQ103B",
"lim": "≤ 0.2",
"unit": "ppm"
},
{
"id": "DEMI_DCS_24",
"name": "Chênh áp bẩy nhựa anion B",
"kks": "00GCF32CP151",
"lim": "H = 0,8",
"unit": "Bar"
}
]
},
{
"name": "Mixed bed",
"items": [
{
"id": "DEMI_DCS_25",
"name": "Chênh áp bẩy hạt nhựa lọc Mixed bed A",
"kks": "00GCF41CP151",
"lim": "H = 0,8",
"unit": "Bar"
},
{
"id": "DEMI_DCS_26",
"name": "Độ dẩn điện đầu ra lọc Mixed bed A",
"kks": "00GCF41CQ101",
"lim": "≤ 0,1",
"unit": "μS/cm"
},
{
"id": "DEMI_DCS_27",
"name": "Chênh áp bẩy hạt nhựa lọc Mixed bed B",
"kks": "00GCF42CP151",
"lim": "H = 0,8",
"unit": "Bar"
},
{
"id": "DEMI_DCS_28",
"name": "Độ dẩn điện đầu ra lọc Mixed bed B",
"kks": "00GCF42CQ101",
"lim": "≤ 0,1",
"unit": "μS/cm"
},
{
"id": "DEMI_DCS_29",
"name": "Lưu lượng đầu ra Mixed bed",
"kks": "00GCF41CF101",
"lim": "L = 80",
"unit": "m³/h"
},
{
"id": "DEMI_DCS_30",
"name": "Độ dẩn điện đầu ra Mixed bed",
"kks": "00GCF41CQ102",
"lim": "≤ 0,1",
"unit": "μS/cm"
},
{
"id": "DEMI_DCS_31",
"name": "Na đầu ra Mixed bed",
"kks": "00GCF11CQ101C",
"lim": "≤ 0.015",
"unit": "ppm"
},
{
"id": "DEMI_DCS_32",
"name": "SiO₂ đầu ra Mixed bed",
"kks": "00GCF31CQ103C",
"lim": "≤ 0.01",
"unit": "ppm"
},
{
"id": "DEMI_DCS_33",
"name": "PH đầu ra Mixed bed",
"kks": "00GCF41CQ104",
"lim": "6.8 ÷ 7.2",
"unit": "pH"
}
]
},
{
"name": "Bồn DEMI",
"items": [
{
"id": "DEMI_DCS_34",
"name": "Mức bồn DEMIN A",
"kks": "00GCL11CL101A",
"lim": "HH = 15140 LL = 1660",
"unit": "mm"
},
{
"id": "DEMI_DCS_35",
"name": "Mức bồn DEMIN A",
"kks": "00GCL11CL101B",
"lim": "HH = 15140 LL = 1660",
"unit": "mm"
},
{
"id": "DEMI_DCS_36",
"name": "Mức bồn DEMIN B",
"kks": "00GCL12CL101A",
"lim": "HH = 15140 LL = 1660",
"unit": "mm"
},
{
"id": "DEMI_DCS_37",
"name": "Mức bồn DEMIN B",
"kks": "00GCL12CL101B",
"lim": "HH = 15140 LL = 1660",
"unit": "mm"
}
]
},
{
"name": "Nước thải trung hòa",
"items": [
{
"id": "DEMI_DCS_38",
"name": "Mức bồn nước thải trung hòa",
"kks": "00GCR10CL101",
"lim": "HH = 4300 LL = 200",
"unit": "mm"
},
{
"id": "DEMI_DCS_39",
"name": "Lưu lượng nước thải trung hòa",
"kks": "00GCR11CF101",
"lim": "L = 90",
"unit": "m³/h"
},
{
"id": "DEMI_DCS_40",
"name": "PH nước thải trung hòa",
"kks": "00GCR11CQ101",
"lim": "H = 8,2 L = 6,6",
"unit": "pH"
},
{
"id": "DEMI_DCS_41",
"name": "Chênh áp lọc đầu hút bơm trung hòa A",
"kks": "00GCR11CP151",
"lim": "H = 0,3",
"unit": "Bar"
},
{
"id": "DEMI_DCS_42",
"name": "Chênh áp lọc đầu hút bơm trung hòa B",
"kks": "00GCR12CP151",
"lim": "H = 0,3",
"unit": "Bar"
}
]
},
{
"name": "NaOH",
"items": [
{
"id": "DEMI_DCS_43",
"name": "Mức bồn lưu trữ NaOH",
"kks": "00GCN30CL101",
"lim": "HH = 4600 LL = 200",
"unit": "mm"
},
{
"id": "DEMI_DCS_44",
"name": "% bơm định lượng NaOH cấp nước thải trung hòa A",
"kks": "00GCN33APOO1",
"lim": "100",
"unit": "%"
},
{
"id": "DEMI_DCS_45",
"name": "% bơm định lượng NaOH cấp nước thải trung hòa B",
"kks": "00GCN34APOO1",
"lim": "100",
"unit": "%"
},
{
"id": "DEMI_DCS_46",
"name": "Mức bồn NaOH hoàn nguyên",
"kks": "00GCN40CL101",
"lim": "H = 1850 LL = 200",
"unit": "mm"
},
{
"id": "DEMI_DCS_47",
"name": "% bơm định lượng NaOH hoàn nguyên A",
"kks": "00GCN41AP001",
"lim": "100",
"unit": "%"
},
{
"id": "DEMI_DCS_48",
"name": "% bơm định lượng NaOH hoàn nguyên B",
"kks": "00GCN42AP001",
"lim": "100",
"unit": "%"
},
{
"id": "DEMI_DCS_49",
"name": "Độ mở van LCV đường kiềm",
"kks": "00GCT10AA104",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "HCl",
"items": [
{
"id": "DEMI_DCS_50",
"name": "Mức bồn lưu trữ HCl",
"kks": "00GCN10CL101",
"lim": "HH = 5100 LL = 200",
"unit": "mm"
},
{
"id": "DEMI_DCS_51",
"name": "% bơm định lượng HCl cấp nước thải trung hòa A",
"kks": "00GCN13APOO1",
"lim": "100",
"unit": "%"
},
{
"id": "DEMI_DCS_52",
"name": "% bơm định lượng HCl cấp nước thải trung hòa B",
"kks": "00GCN14APOO1",
"lim": "100",
"unit": "%"
},
{
"id": "DEMI_DCS_53",
"name": "Mức bồn HCl hoàn nguyên",
"kks": "00GCN20CL101",
"lim": "H = 1650 LL = 200",
"unit": "mm"
},
{
"id": "DEMI_DCS_54",
"name": "% bơm định lượng HCl hoàn nguyên A",
"kks": "00GCN21AP001",
"lim": "100",
"unit": "%"
},
{
"id": "DEMI_DCS_55",
"name": "% bơm định lượng HCl hoàn nguyên B",
"kks": "00GCN22AP001",
"lim": "100",
"unit": "%"
},
{
"id": "DEMI_DCS_56",
"name": "Độ mở van LCV đường axid",
"kks": "00GCP21AA101",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bơm hoàn nguyên",
"items": [
{
"id": "DEMI_DCS_57",
"name": "Chênh áp lọc đầu hút bơm hoàn nguyên A",
"kks": "00GCP11CP151",
"lim": "H = 0,5",
"unit": "Bar"
},
{
"id": "DEMI_DCS_58",
"name": "Chênh áp lọc đầu hút bơm hoàn nguyên B",
"kks": "00GCP12CP151",
"lim": "H = 0,5",
"unit": "Bar"
},
{
"id": "DEMI_DCS_59",
"name": "Lưu lượng đầu thoát bơm hoàn nguyên",
"kks": "00GCF11CF101",
"lim": "L = 6",
"unit": "m³/h"
}
]
}
]
},
{
"id": "DEMI_LOC",
"sys": "Nước khử khoáng",
"where": "Tại chỗ",
"title": "Bảng ghi thông số hệ thống nước khử khoáng tại chỗ",
"secs": [
{
"name": "Bơm cấp DEMI",
"items": [
{
"id": "DEMI_LOC_1",
"name": "Chênh áp lọc đầu hút bơm DEMI A",
"kks": "00GCK11CP151",
"lim": "H = O,5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_2",
"name": "Áp suất đầu đẩy bơm DEMI A",
"kks": "00GCK11CP502",
"lim": "4",
"unit": "Bar"
},
{
"id": "DEMI_LOC_3",
"name": "Chênh áp lọc đầu hút bơm DEMI B",
"kks": "00GCK12CP151",
"lim": "H = O,5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_4",
"name": "Áp suất đầu đẩy bơm DEMI B",
"kks": "00GCK12CP502",
"lim": "4",
"unit": "Bar"
}
]
},
{
"name": "Lọc than hoạt tính",
"items": [
{
"id": "DEMI_LOC_5",
"name": "Lưu lượng đầu vào lọc than hoạt tính A",
"kks": "00GCB11CF101",
"lim": "100",
"unit": "m³/h"
},
{
"id": "DEMI_LOC_6",
"name": "Chênh áp lọc than hoạt tính A",
"kks": "00GCB11CP151",
"lim": "0.8",
"unit": "Bar"
},
{
"id": "DEMI_LOC_7",
"name": "Lưu lượng đầu vào lọc than hoạt tính B",
"kks": "00GCB12CF101",
"lim": "100",
"unit": "m³/h"
},
{
"id": "DEMI_LOC_8",
"name": "Chênh áp lọc than hoạt tính B",
"kks": "00GCB12CP151",
"lim": "0.8",
"unit": "Bar"
}
]
},
{
"name": "Lọc cation",
"items": [
{
"id": "DEMI_LOC_9",
"name": "Áp suất đầu vào lọc cation A",
"kks": "00GCF11CP501",
"lim": "4",
"unit": "Bar"
},
{
"id": "DEMI_LOC_10",
"name": "Áp suất đầu ra lọc cation A",
"kks": "00GCF11CP502",
"lim": "4",
"unit": "Bar"
},
{
"id": "DEMI_LOC_11",
"name": "Chênh áp bẩy hạt nhựa lọc cation A",
"kks": "00GCF11CP151",
"lim": "H = 0,8",
"unit": "Bar"
},
{
"id": "DEMI_LOC_12",
"name": "Áp suất đầu vào lọc cation B",
"kks": "00GCF12CP501",
"lim": "4",
"unit": "Bar"
},
{
"id": "DEMI_LOC_13",
"name": "Áp suất đầu ra lọc cation B",
"kks": "00GCF12CP502",
"lim": "4",
"unit": "Bar"
},
{
"id": "DEMI_LOC_14",
"name": "Chênh áp bẩy hạt nhựa lọc cation B",
"kks": "00GCF12CP151",
"lim": "H = 0,8",
"unit": "Bar"
},
{
"id": "DEMI_LOC_15",
"name": "Nồng độ Na đầu ra lọc cation",
"kks": "00GCF11CQ101",
"lim": "≤ 0.053",
"unit": "ppm"
}
]
},
{
"name": "Tháp khử khí",
"items": [
{
"id": "DEMI_LOC_16",
"name": "Mức bồn tháp khử khí A",
"kks": "00GCF21CL101",
"lim": "HH = 1200 LL = 200",
"unit": "mm"
},
{
"id": "DEMI_LOC_17",
"name": "Áp suất quạt khử khí A của tháp khử khí A",
"kks": "00GCF21CP501",
"lim": "0.5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_18",
"name": "Áp suất quạt khử khí B của tháp khử khí A",
"kks": "00GCF22CP501",
"lim": "0.5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_19",
"name": "Mức bồn tháp khử khí B",
"kks": "00GCF22CL101",
"lim": "HH = 1200 LL = 200",
"unit": "mm"
},
{
"id": "DEMI_LOC_20",
"name": "Áp suất quạt khử khí A của tháp khử khí B",
"kks": "00GCF23CP501",
"lim": "0.5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_21",
"name": "Áp suất quạt khử khí B của tháp khử khí B",
"kks": "00GCF24CP501",
"lim": "0.5",
"unit": "Bar"
}
]
},
{
"name": "Bơm nước khử khí",
"items": [
{
"id": "DEMI_LOC_22",
"name": "Chênh áp lọc đầu hút bơm nước khử khí A",
"kks": "00GCK21CP151",
"lim": "H = 0,3",
"unit": "Bar"
},
{
"id": "DEMI_LOC_23",
"name": "Áp suất đầu đẩy bơm nước khử khí A",
"kks": "00GCK21CP502",
"lim": "5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_24",
"name": "Chênh áp lọc đầu hút bơm nước khử khí B",
"kks": "00GCK22CP151",
"lim": "H = 0,3",
"unit": "Bar"
},
{
"id": "DEMI_LOC_25",
"name": "Áp suất đầu đẩy bơm nước khử khí B",
"kks": "00GCK22CP502",
"lim": "5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_26",
"name": "Chênh áp lọc đầu hút bơm nước khử khí C",
"kks": "00GCK23CP151",
"lim": "H = 0,3",
"unit": "Bar"
},
{
"id": "DEMI_LOC_27",
"name": "Áp suất đầu đẩy bơm nước khử khí C",
"kks": "00GCK23CP502",
"lim": "5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_28",
"name": "Chênh áp lọc đầu hút bơm nước khử khí D",
"kks": "00GCK24CP151",
"lim": "H = 0,3",
"unit": "Bar"
},
{
"id": "DEMI_LOC_29",
"name": "Áp suất đầu đẩy bơm nước khử khí D",
"kks": "00GCK24CP502",
"lim": "5",
"unit": "Bar"
}
]
},
{
"name": "Lọc anion",
"items": [
{
"id": "DEMI_LOC_30",
"name": "Lưu lượng đầu vào lọc anion A",
"kks": "00GCF31CF101",
"lim": "L = 100",
"unit": "m³/h"
},
{
"id": "DEMI_LOC_31",
"name": "Áp suất đầu vào lọc anion A",
"kks": "00GCF31CP501",
"lim": "5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_32",
"name": "Áp suất đầu ra lọc anion A",
"kks": "00GCF31CP502",
"lim": "5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_33",
"name": "Chênh áp bẩy hạt nhựa lọc anion A",
"kks": "00GCF31CP151",
"lim": "H = 0,8",
"unit": "Bar"
},
{
"id": "DEMI_LOC_34",
"name": "Độ dẩn điện đầu ra lọc anion A",
"kks": "00GCF31CQ101",
"lim": "≤ 0.57",
"unit": "μS/cm"
},
{
"id": "DEMI_LOC_35",
"name": "Lưu lượng đầu vào lọc anion B",
"kks": "00GCF32CF101",
"lim": "L = 100",
"unit": "m³/h"
},
{
"id": "DEMI_LOC_36",
"name": "Áp suất đầu vào lọc anion B",
"kks": "00GCF32CP501",
"lim": "5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_37",
"name": "Áp suất đầu ra lọc anion B",
"kks": "00GCF32CP502",
"lim": "5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_38",
"name": "Chênh áp bẩy hạt nhựa lọc anion B",
"kks": "00GCF32CP151",
"lim": "H = 0,8",
"unit": "Bar"
},
{
"id": "DEMI_LOC_39",
"name": "Độ dẩn điện đầu ra lọc anion B",
"kks": "00GCF32CQ101",
"lim": "≤ 0.57",
"unit": "μS/cm"
},
{
"id": "DEMI_LOC_40",
"name": "Nồng độ SiO₂ đầu ra lọc anion",
"kks": "00GCF32CQ103",
"lim": "≤ 0.2",
"unit": "ppm"
}
]
},
{
"name": "Mixed bed",
"items": [
{
"id": "DEMI_LOC_41",
"name": "Áp suất đầu vào lọc Mixed bed A",
"kks": "00GCF41CP501",
"lim": "4",
"unit": "Bar"
},
{
"id": "DEMI_LOC_42",
"name": "Áp suất đầu ra lọc Mixed bed A",
"kks": "00GCF41CP502",
"lim": "4",
"unit": "Bar"
},
{
"id": "DEMI_LOC_43",
"name": "Chênh áp bẩy hạt nhựa lọc Mixed bed A",
"kks": "00GCF41CP151",
"lim": "H = 0,8",
"unit": "Bar"
},
{
"id": "DEMI_LOC_44",
"name": "Độ dẩn điện đầu ra lọc Mixed bed A",
"kks": "00GCF41CQ101",
"lim": "≤ 0,1",
"unit": "μS/cm"
},
{
"id": "DEMI_LOC_45",
"name": "Áp suất đầu vào lọc Mixed bed B",
"kks": "00GCF42CP501",
"lim": "4",
"unit": "Bar"
},
{
"id": "DEMI_LOC_46",
"name": "Áp suất đầu ra lọc Mixed bed B",
"kks": "00GCF42CP502",
"lim": "4",
"unit": "Bar"
},
{
"id": "DEMI_LOC_47",
"name": "Chênh áp bẩy hạt nhựa lọc Mixed bed B",
"kks": "00GCF42CP151",
"lim": "H = 0,8",
"unit": "Bar"
},
{
"id": "DEMI_LOC_48",
"name": "Độ dẩn điện đầu ra lọc Mixed bed B",
"kks": "00GCF42CQ101",
"lim": "≤ 0,1",
"unit": "μS/cm"
},
{
"id": "DEMI_LOC_49",
"name": "Lưu lượng đầu ra Mixed bed",
"kks": "00GCF41CF101",
"lim": "L = 100",
"unit": "m³/h"
},
{
"id": "DEMI_LOC_50",
"name": "Độ dẩn điện đầu ra Mixed bed",
"kks": "00GCF41CQ102",
"lim": "≤ 0,1",
"unit": "μS/cm"
},
{
"id": "DEMI_LOC_51",
"name": "PH đầu ra Mixed bed",
"kks": "00GCF41CQ104",
"lim": "6.8 ÷ 7.2",
"unit": "pH"
},
{
"id": "DEMI_LOC_52",
"name": "Na đầu ra Mixed bed",
"kks": "00GCF11CQ101C",
"lim": "≤ 0.015",
"unit": "ppm"
},
{
"id": "DEMI_LOC_53",
"name": "SiO₂ đầu ra Mixed bed",
"kks": "00GCF31CQ103C",
"lim": "≤ 0.01",
"unit": "ppm"
}
]
},
{
"name": "Bồn DEMI",
"items": [
{
"id": "DEMI_LOC_54",
"name": "Mức bồn tại chỗ bồn DEMI A",
"kks": "00GCL11CL101",
"lim": "HH = 15140 LL = 1660",
"unit": "mm"
},
{
"id": "DEMI_LOC_55",
"name": "Mức bồn tại chỗ bồn DEMI B",
"kks": "00GCL12CL101",
"lim": "HH = 15140 LL = 1660",
"unit": "mm"
}
]
},
{
"name": "Bơm hoàn nguyên",
"items": [
{
"id": "DEMI_LOC_56",
"name": "Chênh áp lọc đầu hút bơm hoàn nguyên A",
"kks": "00GCP11CP151",
"lim": "0,5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_57",
"name": "Áp suất đầu thoát bơm hoàn nguyên A",
"kks": "00GCP11CP102",
"lim": "3.5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_58",
"name": "Chênh áp lọc đầu hút bơm hoàn nguyên B",
"kks": "00GCP12CP151",
"lim": "0,5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_59",
"name": "Áp suất đầu thoát bơm hoàn nguyên B",
"kks": "00GCP12CP102",
"lim": "3.5",
"unit": "Bar"
}
]
},
{
"name": "Bồn lưu trữ NaOH",
"items": [
{
"id": "DEMI_LOC_60",
"name": "Mức bồn tại chỗ bồn lưu trữ NaOH",
"kks": "00GCN30CL501/502/503",
"lim": "H1= 0-1700 H2=1500-3100 H3= 2900-4600",
"unit": "mm"
},
{
"id": "DEMI_LOC_61",
"name": "Mức bồn online bồn lưu trữ NaOH",
"kks": "00GCN30CL101",
"lim": "HH = 4600 LL = 200",
"unit": "mm"
}
]
},
{
"name": "Bồn lưu trữ HCl",
"items": [
{
"id": "DEMI_LOC_62",
"name": "Mức bồn tại chỗ bồn lưu trữ HCl",
"kks": "00GCN10CL501/502/503",
"lim": "H1= 0-1900 H2=1600-3400 H3= 3100-5000",
"unit": "mm"
},
{
"id": "DEMI_LOC_63",
"name": "Mức bồn online bồn lưu trữ HCl",
"kks": "00GCN10CL101",
"lim": "HH = 5100 LL = 200",
"unit": "mm"
}
]
},
{
"name": "Mức bồn NaOH hoàn nguyên",
"items": [
{
"id": "DEMI_LOC_64",
"name": "Mức bồn tại chỗ bồn NaOH hoàn nguyên",
"kks": "00GCN41CL501",
"lim": "1850",
"unit": "mm"
},
{
"id": "DEMI_LOC_65",
"name": "Mức bồn online bồn NaOH hoàn nguyên",
"kks": "00GCN41CL101",
"lim": "H = 1850 LL = 200",
"unit": "mm"
},
{
"id": "DEMI_LOC_66",
"name": "Stroke bơm định lượng A",
"kks": "00GCN41AP001",
"lim": "100",
"unit": "%"
},
{
"id": "DEMI_LOC_67",
"name": "Stroke bơm định lượng B",
"kks": "00GCN42AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Mức bồn HCl hoàn nguyên",
"items": [
{
"id": "DEMI_LOC_68",
"name": "Mức bồn tại chỗ bồn HCl hoàn nguyên",
"kks": "00GCN20CL501",
"lim": "1650",
"unit": "mm"
},
{
"id": "DEMI_LOC_69",
"name": "Mức bồn online bồn HCl hoàn nguyên",
"kks": "00GCN20CL101",
"lim": "H = 1650 LL = 200",
"unit": "mm"
},
{
"id": "DEMI_LOC_70",
"name": "Stroke bơm định lượng A",
"kks": "00GCN21AP001",
"lim": "100",
"unit": "%"
},
{
"id": "DEMI_LOC_71",
"name": "Stroke bơm định lượng B",
"kks": "00GCN22AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn khí nén",
"items": [
{
"id": "DEMI_LOC_72",
"name": "Áp suất bồn khí nén",
"kks": "00GCX10CP101",
"lim": "11",
"unit": "Bar"
}
]
},
{
"name": "Nước thải trung hòa",
"items": [
{
"id": "DEMI_LOC_73",
"name": "Mức bồn nước thải trung hòa",
"kks": "00GCR10CL101",
"lim": "HH = 4300 LL = 200",
"unit": "mm"
},
{
"id": "DEMI_LOC_74",
"name": "Lưu lượng nước thải trung hòa",
"kks": "00GCR11CF101",
"lim": "L = 90",
"unit": "m³/h"
},
{
"id": "DEMI_LOC_75",
"name": "PH nước thải trung hòa",
"kks": "00GCR11CQ001",
"lim": "H = 8,2 L = 6,6",
"unit": "pH"
},
{
"id": "DEMI_LOC_76",
"name": "Chênh áp lọc đầu hút bơm trung hòa A",
"kks": "00GCR11CP151",
"lim": "H = 0,3",
"unit": "Bar"
},
{
"id": "DEMI_LOC_77",
"name": "Áp suất đầu hút bơm trung hòa A",
"kks": "00GCR11CP501",
"lim": "3.5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_78",
"name": "Áp suất đầu đẩy bơm trung hòa A",
"kks": "00GCR11CP502",
"lim": "3.5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_79",
"name": "Chênh áp lọc đầu hút bơm trung hòa B",
"kks": "00GCR12CP151",
"lim": "H = 0,3",
"unit": "Bar"
},
{
"id": "DEMI_LOC_80",
"name": "Áp suất đầu hút bơm trung hòa B",
"kks": "00GCR12CP501",
"lim": "3.5",
"unit": "Bar"
},
{
"id": "DEMI_LOC_81",
"name": "Áp suất đầu đẩy bơm trung hòa B",
"kks": "00GCR12CP502",
"lim": "3.5",
"unit": "Bar"
}
]
},
{
"name": "Nhà bơm chữa cháy",
"items": [
{
"id": "DEMI_LOC_82",
"name": "Áp suất bơm bù áp A",
"kks": "",
"lim": "9",
"unit": "Bar"
},
{
"id": "DEMI_LOC_83",
"name": "Áp suất bơm bù áp B",
"kks": "",
"lim": "9",
"unit": "Bar"
},
{
"id": "DEMI_LOC_84",
"name": "Áp suất bơm điện",
"kks": "",
"lim": "8",
"unit": "Bar"
},
{
"id": "DEMI_LOC_85",
"name": "Áp suất bơm diezel",
"kks": "",
"lim": "7",
"unit": "Bar"
}
]
}
]
},
{
"id": "THAI_DCS",
"sys": "Nước thải",
"where": "DCS",
"title": "Bảng ghi thông số hệ thống nước thải tại DCS",
"secs": [
{
"name": "Máy sục khí cho bể không thường xuyên và thường xuyên (00GNK31/32/33AN001)",
"items": [
{
"id": "THAI_DCS_1",
"name": "Nhiệt độ động cơ máy sục khí A",
"kks": "00GNK31CT101",
"lim": "90",
"unit": "°C"
},
{
"id": "THAI_DCS_2",
"name": "Nhiệt độ động cơ máy sục khí B",
"kks": "00GNK32CT101",
"lim": "90",
"unit": "°C"
},
{
"id": "THAI_DCS_3",
"name": "Nhiệt độ động cơ máy sục khí C",
"kks": "00GNK33CT101",
"lim": "90",
"unit": "°C"
}
]
},
{
"name": "Bể nước thải không thường xuyên (00GNK20BB001)",
"items": [
{
"id": "THAI_DCS_4",
"name": "Mực nước bể nước thải không thường xuyên",
"kks": "00GNK20CL101",
"lim": "4500",
"unit": "mm"
}
]
},
{
"name": "Bơm nước thải không thường xuyên (00GNK21/22AP001)",
"items": [
{
"id": "THAI_DCS_5",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GNK21CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_DCS_6",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GNK22CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_DCS_7",
"name": "Lưu lượng đầu đẩy của bơm",
"kks": "00GNK21CF101",
"lim": "89",
"unit": "m³/h"
}
]
},
{
"name": "Bể nước thải thường xuyên (00GNK30BB001)",
"items": [
{
"id": "THAI_DCS_8",
"name": "Mực nước bể nước thải thường xuyên",
"kks": "00GNK30CL101",
"lim": "4500",
"unit": "mm"
},
{
"id": "THAI_DCS_9",
"name": "Độ pH bể nước thải thường xuyên",
"kks": "00GNK30CQ101",
"lim": "8",
"unit": "-"
}
]
},
{
"name": "Bơm nước thải thường xuyên (00GNK31/32AP001)",
"items": [
{
"id": "THAI_DCS_10",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GNK31CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_DCS_11",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GNK32CP151",
"lim": "0.3",
"unit": "Bar"
}
]
},
{
"name": "Hệ thống lắng",
"items": [
{
"id": "THAI_DCS_12",
"name": "Lưu lượng đầu vào hệ thống",
"kks": "00GNK31CF101",
"lim": "177",
"unit": "m³/h"
},
{
"id": "THAI_DCS_13",
"name": "Độ pH bể điều chỉnh pH đầu tiên",
"kks": "00GNK40CQ101",
"lim": "8.5",
"unit": "-"
}
]
},
{
"name": "Bơm chuyển bùn bể lắng (00GNB11/12AP001)",
"items": [
{
"id": "THAI_DCS_14",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNB11CP502",
"lim": "3",
"unit": "Bar"
}
]
},
{
"name": "Bể sau lắng (00GNB20BB001)",
"items": [
{
"id": "THAI_DCS_15",
"name": "Mực nước bể sau lắng",
"kks": "00GNB20CL101",
"lim": "4800",
"unit": "mm"
}
]
},
{
"name": "Bơm cấp cho tháp lọc 2 lớp (00GNB21/22AP001)",
"items": [
{
"id": "THAI_DCS_16",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GNB21CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_DCS_17",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GNB22CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_DCS_18",
"name": "Lưu lượng đầu đẩy của bơm",
"kks": "00GNB21CF101",
"lim": "177",
"unit": "m³/h"
}
]
},
{
"name": "Tháp lọc 2 lớp (00GNB31/32AT001))",
"items": [
{
"id": "THAI_DCS_19",
"name": "Chênh áp tháp lọc 2 lớp A",
"kks": "00GNB31CP151",
"lim": "0.8",
"unit": "Bar"
},
{
"id": "THAI_DCS_20",
"name": "Chênh áp tháp lọc 2 lớp B",
"kks": "00GNB32CP151",
"lim": "0.8",
"unit": "Bar"
}
]
},
{
"name": "Tháp lọc than hoạt tính (00GNB41/42AT001))",
"items": [
{
"id": "THAI_DCS_21",
"name": "Chênh áp tháp lọc than hoạt tính A",
"kks": "00GNB41CP151",
"lim": "0.8",
"unit": "Bar"
},
{
"id": "THAI_DCS_22",
"name": "Chênh áp tháp lọc than hoạt tính B",
"kks": "00GNB42CP151",
"lim": "0.8",
"unit": "Bar"
},
{
"id": "THAI_DCS_23",
"name": "Độ đục đầu ra tháp lọc",
"kks": "00GNB41CQ101",
"lim": "10",
"unit": "NTU"
}
]
},
{
"name": "Bể điều chỉnh pH cuối cùng (00GNK70BB001)",
"items": [
{
"id": "THAI_DCS_24",
"name": "Độ pH bể điều chỉnh pH cuối cùng",
"kks": "00GNK70CQ101",
"lim": "5,5-9",
"unit": "-"
}
]
},
{
"name": "Bể nước thải sau xử lý (00GNB30BB001)",
"items": [
{
"id": "THAI_DCS_25",
"name": "Mực nước bể nước thải sau xử lý",
"kks": "00GNB30CL102",
"lim": "4800",
"unit": "mm"
}
]
},
{
"name": "Bơm nước thải sau xử lý (00GNB41/42AP001)",
"items": [
{
"id": "THAI_DCS_26",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GNB41CP152",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_DCS_27",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNB41CP504",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_DCS_28",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GNB42CP152",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_DCS_29",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GNB42CP504",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_DCS_30",
"name": "Lưu lượng đầu đẩy của bơm",
"kks": "00GNB41CF101",
"lim": "177",
"unit": "m³/h"
},
{
"id": "THAI_DCS_31",
"name": "Nhiệt độ nước đầu ra của bơm",
"kks": "00GNB41CT101",
"lim": "40",
"unit": "°C"
}
]
},
{
"name": "Bơm rửa ngược hệ thống xử lý nước thải (00GNB31/32AP001)",
"items": [
{
"id": "THAI_DCS_32",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GNB31CP152",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_DCS_33",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNB31CP504",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_DCS_34",
"name": "Nhiệt độ động cơ bơm A",
"kks": "00GNB31CT101",
"lim": "50",
"unit": "°C"
},
{
"id": "THAI_DCS_35",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GNB32CP152",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_DCS_36",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GNB32CP504",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_DCS_37",
"name": "Nhiệt độ động cơ bơm B",
"kks": "00GNB32CT101",
"lim": "50",
"unit": "°C"
},
{
"id": "THAI_DCS_38",
"name": "Lưu lượng đầu đẩy của bơm",
"kks": "00GNB31CF101",
"lim": "177",
"unit": "m³/h"
}
]
},
{
"name": "Quạt sục khí rửa ngược cho tháp lọc 2 lớp (00GNB51/52AN001)",
"items": [
{
"id": "THAI_DCS_39",
"name": "Áp suất đầu thoát quạt sục khí A",
"kks": "00GNB51CP503",
"lim": "5",
"unit": "Bar"
},
{
"id": "THAI_DCS_40",
"name": "Áp suất đầu thoát quạt sục khí B",
"kks": "00GNB52CP503",
"lim": "5",
"unit": "Bar"
}
]
},
{
"name": "Bồn định lượng Axit (00GNN40BB001)",
"items": [
{
"id": "THAI_DCS_41",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN40CL101",
"lim": "1350",
"unit": "mm"
},
{
"id": "THAI_DCS_42",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN40CL501",
"lim": "1300",
"unit": "mm"
},
{
"id": "THAI_DCS_43",
"name": "Stroke bơm định lượng A",
"kks": "00GNN41AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_44",
"name": "Stroke bơm định lượng B",
"kks": "00GNN42AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng Caustic (00GNN30BB001)",
"items": [
{
"id": "THAI_DCS_45",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN30CL101",
"lim": "1250",
"unit": "mm"
},
{
"id": "THAI_DCS_46",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN30CL501",
"lim": "1200",
"unit": "mm"
},
{
"id": "THAI_DCS_47",
"name": "Nhiệt độ trong bồn",
"kks": "00GNN30CT101",
"lim": "40",
"unit": "°C"
},
{
"id": "THAI_DCS_48",
"name": "Stroke bơm định lượng A",
"kks": "00GNN31AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_49",
"name": "Stroke bơm định lượng B",
"kks": "00GNN32AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng NaOCl (00GNN70BB001)",
"items": [
{
"id": "THAI_DCS_50",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN70CL101",
"lim": "1250",
"unit": "mm"
},
{
"id": "THAI_DCS_51",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN70CL501",
"lim": "1200",
"unit": "mm"
},
{
"id": "THAI_DCS_52",
"name": "Stroke bơm định lượng A",
"kks": "00GNN71AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_53",
"name": "Stroke bơm định lượng B",
"kks": "00GNN72AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Hệ thống định lượng A-polymer (00GNN20BB001)",
"items": [
{
"id": "THAI_DCS_54",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN20CL101",
"lim": "900",
"unit": "mm"
},
{
"id": "THAI_DCS_55",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN20CL501",
"lim": "680",
"unit": "mm"
},
{
"id": "THAI_DCS_56",
"name": "Stroke bơm định lượng A",
"kks": "00GNN21AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_57",
"name": "Stroke bơm định lượng B",
"kks": "00GNN22AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Hệ thống định lượng Alum (00GNN20BB001)",
"items": [
{
"id": "THAI_DCS_58",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN10CL101",
"lim": "700",
"unit": "mm"
},
{
"id": "THAI_DCS_59",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN10CL501",
"lim": "480",
"unit": "mm"
},
{
"id": "THAI_DCS_60",
"name": "Stroke bơm định lượng A",
"kks": "00GNN11AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_61",
"name": "Stroke bơm định lượng B",
"kks": "00GNN12AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "EMS",
"items": [
{
"id": "THAI_DCS_62",
"name": "COD",
"kks": "",
"lim": "150",
"unit": "mg/L"
},
{
"id": "THAI_DCS_63",
"name": "TSS",
"kks": "",
"lim": "100",
"unit": "mg/L"
},
{
"id": "THAI_DCS_64",
"name": "pH",
"kks": "",
"lim": "5,5-9",
"unit": "-"
},
{
"id": "THAI_DCS_65",
"name": "Amoni (NH4+)",
"kks": "",
"lim": "10",
"unit": "mg/L"
},
{
"id": "THAI_DCS_66",
"name": "Nhiệt độ",
"kks": "",
"lim": "40",
"unit": "℃"
},
{
"id": "THAI_DCS_67",
"name": "DO",
"kks": "",
"lim": "10",
"unit": "mg/L"
}
]
},
{
"name": "Bơm chuyển bùn đặc (00GNS51/52AP001)",
"items": [
{
"id": "THAI_DCS_68",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNS51CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_DCS_69",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GNS52CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_DCS_70",
"name": "Lưu lượng đầu đẩy của bơm",
"kks": "00GNS51CF101",
"lim": "5",
"unit": "m³/h"
}
]
},
{
"name": "Bơm rửa băng tải (00GNS31/32AP001)",
"items": [
{
"id": "THAI_DCS_71",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNS31CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_DCS_72",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GNS32CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_DCS_73",
"name": "Chênh áp bộ lọc tự làm sạch",
"kks": "00GNS40CP151",
"lim": "0.5",
"unit": "Bar"
}
]
},
{
"name": "Hệ thống định lượng C-polymer (00GNN60BB001)",
"items": [
{
"id": "THAI_DCS_74",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN60CL101",
"lim": "1150",
"unit": "mm"
},
{
"id": "THAI_DCS_75",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN60CL501",
"lim": "680",
"unit": "mm"
},
{
"id": "THAI_DCS_76",
"name": "Stroke bơm định lượng A",
"kks": "00GNN61AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_77",
"name": "Stroke bơm định lượng B",
"kks": "00GNN62AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bình khí nén (00GCX10/20BB001)",
"items": [
{
"id": "THAI_DCS_78",
"name": "Áp suất bình khí nén cho xử lý nước",
"kks": "00GCX10CP502",
"lim": "7",
"unit": "Bar"
},
{
"id": "THAI_DCS_79",
"name": "Áp suất bình khí nén cho xử lý nước thải",
"kks": "00GCX20CP101",
"lim": "7",
"unit": "Bar"
}
]
},
{
"name": "Xử lý nước thải nhiễm dầu",
"items": [
{
"id": "THAI_DCS_80",
"name": "Mực bể nước thải nhiễm dầu",
"kks": "00GNK10CL101",
"lim": "4800",
"unit": "mm"
},
{
"id": "THAI_DCS_81",
"name": "Mực bể chứa bùn dầu",
"kks": "00GNS10CL101",
"lim": "1600",
"unit": "mm"
},
{
"id": "THAI_DCS_82",
"name": "Chỉ số hàm lượng dầu OIL sau xử lý",
"kks": "00GND21CQ101",
"lim": "H ≥ 4",
"unit": "ppm"
},
{
"id": "THAI_DCS_83",
"name": "Chênh áp bơm nước thải nhiễm dầu",
"kks": "00GNK11CP151",
"lim": "H ≥ 0,03",
"unit": "Mpa"
},
{
"id": "THAI_DCS_84",
"name": "Chênh áp bơm nước thải nhiễm dầu (00GNK12CP151)",
"kks": "00GNK12CP151",
"lim": "",
"unit": "Mpa"
}
]
},
{
"name": "Xử lý nước thải sinh hoạt",
"items": [
{
"id": "THAI_DCS_85",
"name": "Mực nước bể đệm và bể cân bằng",
"kks": "00GRK20CL101",
"lim": "2800",
"unit": "mm"
},
{
"id": "THAI_DCS_86",
"name": "Chỉ số hàm lượng oxy hòa tan DO bể hiếu khí",
"kks": "00GRK70CQ101",
"lim": "H ≤ 10",
"unit": "ppm"
},
{
"id": "THAI_DCS_87",
"name": "Mức bồn NaOCl",
"kks": "00GRN10CL101",
"lim": "850",
"unit": "mm"
},
{
"id": "THAI_DCS_88",
"name": "Stroke bơm định lượng A",
"kks": "00GNK11AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_89",
"name": "Stroke bơm định lượng B",
"kks": "00GNK12AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_90",
"name": "Mực nước bể nước thải sau xử lý",
"kks": "00GRK50CL101",
"lim": "2650",
"unit": "mm"
},
{
"id": "THAI_DCS_91",
"name": "Mức bể chứa bùn đặc",
"kks": "00GRK60CL101",
"lim": "2600",
"unit": "mm"
},
{
"id": "THAI_DCS_92",
"name": "Lưu lượng nước thải sinh hoạt sau xử lý về bơm xả nước thải",
"kks": "00GRK51CF101",
"lim": "5",
"unit": "m³/h"
}
]
},
{
"name": "Hệ thống lắng",
"items": [
{
"id": "THAI_DCS_93",
"name": "Lưu lượng đầu vào hệ thống",
"kks": "00GND11CF101",
"lim": "960",
"unit": "m³/h"
},
{
"id": "THAI_DCS_94",
"name": "Độ pH đầu vào nước thải nhiễm than",
"kks": "00GND10CQ101",
"lim": "6-9",
"unit": "-"
},
{
"id": "THAI_DCS_95",
"name": "Mực nước bể lắng",
"kks": "00GNB40AT001",
"lim": "4000",
"unit": "mm"
},
{
"id": "THAI_DCS_96",
"name": "Độ pH bể lắng",
"kks": "00GND40CQ101",
"lim": "6.5-8.5",
"unit": "-"
}
]
},
{
"name": "Bể sau lắng (00GNB20BB001)",
"items": [
{
"id": "THAI_DCS_97",
"name": "Mực nước bể sau lắng",
"kks": "00GNK51BB001",
"lim": "2900",
"unit": "mm"
}
]
},
{
"name": "Bơm sau lắng (00GMG83/84AP001)",
"items": [
{
"id": "THAI_DCS_98",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GMG83CP101",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_DCS_99",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GMG84CP101",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_DCS_100",
"name": "Lưu lượng đầu đẩy của bơm",
"kks": "00GMG83AP001 / 00GMG84AP001",
"lim": "640",
"unit": "m³/h"
}
]
},
{
"name": "Bồn định lượng Axit (00GNN11BB001)",
"items": [
{
"id": "THAI_DCS_101",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN11CL101",
"lim": "2150",
"unit": "mm"
},
{
"id": "THAI_DCS_102",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN11CL101",
"lim": "1850",
"unit": "mm"
},
{
"id": "THAI_DCS_103",
"name": "Stroke bơm định lượng A",
"kks": "00GNN14AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_104",
"name": "Stroke bơm định lượng B",
"kks": "00GNN15AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Hệ thống định lượng A-polymer (00GNN50BB001)",
"items": [
{
"id": "THAI_DCS_105",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN50CL101",
"lim": "1350",
"unit": "mm"
},
{
"id": "THAI_DCS_106",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN50CL501",
"lim": "1300",
"unit": "mm"
},
{
"id": "THAI_DCS_107",
"name": "Stroke bơm định lượng A",
"kks": "00GNN44AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_108",
"name": "Stroke bơm định lượng B",
"kks": "00GNN45AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng Caustic (00GNN21BB001)",
"items": [
{
"id": "THAI_DCS_109",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN30CL101",
"lim": "3800",
"unit": "mm"
},
{
"id": "THAI_DCS_110",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN30CL101",
"lim": "3500",
"unit": "mm"
},
{
"id": "THAI_DCS_111",
"name": "Stroke bơm định lượng A",
"kks": "00GNN26AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_112",
"name": "Stroke bơm định lượng B",
"kks": "00GNN27AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Hệ thống định lượng Alum (00GNN23BB001)",
"items": [
{
"id": "THAI_DCS_113",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN23CL101",
"lim": "2800",
"unit": "mm"
},
{
"id": "THAI_DCS_114",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN23CL101",
"lim": "2500",
"unit": "mm"
},
{
"id": "THAI_DCS_115",
"name": "Stroke bơm định lượng A",
"kks": "00GNN36AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_116",
"name": "Stroke bơm định lượng B",
"kks": "00GNN37AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng Liquid Chelate (00GNN51BB001)",
"items": [
{
"id": "THAI_DCS_117",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN51CL101",
"lim": "1200",
"unit": "mm"
},
{
"id": "THAI_DCS_118",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN51CL101",
"lim": "1200",
"unit": "mm"
},
{
"id": "THAI_DCS_119",
"name": "Stroke bơm định lượng A",
"kks": "00GNN51AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_120",
"name": "Stroke bơm định lượng B",
"kks": "00GNN53AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng NaOCl (00GNN61BB001)",
"items": [
{
"id": "THAI_DCS_121",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN61CL101",
"lim": "2000",
"unit": "mm"
},
{
"id": "THAI_DCS_122",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN61CL501",
"lim": "1850",
"unit": "mm"
},
{
"id": "THAI_DCS_123",
"name": "Stroke bơm định lượng A",
"kks": "00GNN64AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_DCS_124",
"name": "Stroke bơm định lượng B",
"kks": "00GNN65AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "EMS",
"items": [
{
"id": "THAI_DCS_125",
"name": "COD",
"kks": "",
"lim": "150",
"unit": "mg/L"
},
{
"id": "THAI_DCS_126",
"name": "TSS",
"kks": "",
"lim": "100",
"unit": "mg/L"
},
{
"id": "THAI_DCS_127",
"name": "pH",
"kks": "",
"lim": "5,5-9",
"unit": "-"
},
{
"id": "THAI_DCS_128",
"name": "Amoni (NH4+)",
"kks": "",
"lim": "10",
"unit": "mg/L"
}
]
}
]
},
{
"id": "THAI_LOC",
"sys": "Nước thải",
"where": "Tại chỗ",
"title": "Bảng ghi thông số hệ thống nước thải tại chỗ",
"secs": [
{
"name": "Máy sục khí cho bể không thường xuyên và thường xuyên (00GNK31/32/33AN001)",
"items": [
{
"id": "THAI_LOC_1",
"name": "Áp suất đầu thoát máy sục khí A",
"kks": "00GNK31CP503",
"lim": "5",
"unit": "Bar"
},
{
"id": "THAI_LOC_2",
"name": "Nhiệt độ động cơ máy sục khí A",
"kks": "00GNK31CT101",
"lim": "90",
"unit": "°C"
},
{
"id": "THAI_LOC_3",
"name": "Áp suất đầu thoát máy sục khí B",
"kks": "00GNK32CP503",
"lim": "5",
"unit": "Bar"
},
{
"id": "THAI_LOC_4",
"name": "Nhiệt độ động cơ máy sục khí B",
"kks": "00GNK32CT101",
"lim": "90",
"unit": "°C"
},
{
"id": "THAI_LOC_5",
"name": "Áp suất đầu thoát máy sục khí C",
"kks": "00GNK33CP503",
"lim": "5",
"unit": "Bar"
},
{
"id": "THAI_LOC_6",
"name": "Nhiệt độ động cơ máy sục khí C",
"kks": "00GNK33CT101",
"lim": "90",
"unit": "°C"
}
]
},
{
"name": "Bể nước thải không thường xuyên (00GNK20BB001)",
"items": [
{
"id": "THAI_LOC_7",
"name": "Mực nước bể nước thải không thường xuyên",
"kks": "00GNK20CL101",
"lim": "4500",
"unit": "mm"
}
]
},
{
"name": "Bơm nước thải không thường xuyên (00GNK21/22AP001)",
"items": [
{
"id": "THAI_LOC_8",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GNK21CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_LOC_9",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNK21CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_10",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GNK22CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_LOC_11",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GNK22CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_12",
"name": "Lưu lượng đầu đẩy của bơm",
"kks": "00GNK21CF101",
"lim": "89",
"unit": "m³/h"
}
]
},
{
"name": "Bể nước thải thường xuyên (00GNK30BB001)",
"items": [
{
"id": "THAI_LOC_13",
"name": "Mực nước bể nước thải thường xuyên",
"kks": "00GNK30CL101",
"lim": "4500",
"unit": "mm"
},
{
"id": "THAI_LOC_14",
"name": "Độ pH bể nước thải thường xuyên",
"kks": "00GNK30CQ101",
"lim": "8",
"unit": "-"
}
]
},
{
"name": "Bơm nước thải thường xuyên (00GNK31/32AP001)",
"items": [
{
"id": "THAI_LOC_15",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GNK31CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_LOC_16",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNK31CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_17",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GNK32CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_LOC_18",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GNK32CP502",
"lim": "3",
"unit": "Bar"
}
]
},
{
"name": "Hệ thống lắng",
"items": [
{
"id": "THAI_LOC_19",
"name": "Lưu lượng đầu vào hệ thống",
"kks": "00GNK31CF101",
"lim": "177",
"unit": "m³/h"
},
{
"id": "THAI_LOC_20",
"name": "Độ pH bể điều chỉnh pH đầu tiên",
"kks": "00GNK40CQ101",
"lim": "8.5",
"unit": "-"
}
]
},
{
"name": "Bơm chuyển bùn bể lắng (00GNB11/12AP001)",
"items": [
{
"id": "THAI_LOC_21",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNB11CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_22",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GNB12CP502",
"lim": "3",
"unit": "Bar"
}
]
},
{
"name": "Bể sau lắng (00GNB20BB001)",
"items": [
{
"id": "THAI_LOC_23",
"name": "Mực nước bể sau lắng",
"kks": "00GNB20CL101",
"lim": "4500",
"unit": "mm"
}
]
},
{
"name": "Bơm cấp cho tháp lọc 2 lớp (00GNB21/22AP001)",
"items": [
{
"id": "THAI_LOC_24",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GNB21CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_LOC_25",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNB21CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_26",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GNB22CP151",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_LOC_27",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GNB22CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_28",
"name": "Lưu lượng đầu đẩy của bơm",
"kks": "00GNB21CF101",
"lim": "177",
"unit": "m³/h"
}
]
},
{
"name": "Tháp lọc 2 lớp (00GNB31/32AT001))",
"items": [
{
"id": "THAI_LOC_29",
"name": "Chênh áp tháp lọc 2 lớp A",
"kks": "00GNB31CP151",
"lim": "0.5",
"unit": "Bar"
},
{
"id": "THAI_LOC_30",
"name": "Chênh áp tháp lọc 2 lớp B",
"kks": "00GNB32CP151",
"lim": "0.5",
"unit": "Bar"
}
]
},
{
"name": "Tháp lọc than hoạt tính (00GNB41/42AT001))",
"items": [
{
"id": "THAI_LOC_31",
"name": "Chênh áp tháp lọc than hoạt tính A",
"kks": "00GNB41CP151",
"lim": "0.5",
"unit": "Bar"
},
{
"id": "THAI_LOC_32",
"name": "Chênh áp tháp lọc than hoạt tính B",
"kks": "00GNB42CP151",
"lim": "0.5",
"unit": "Bar"
},
{
"id": "THAI_LOC_33",
"name": "Độ đục đầu ra tháp lọc",
"kks": "00GNB41CQ101",
"lim": "10",
"unit": "NTU"
}
]
},
{
"name": "Bể điều chỉnh pH cuối cùng (00GNK70BB001)",
"items": [
{
"id": "THAI_LOC_34",
"name": "Độ pH bể điều chỉnh pH cuối cùng",
"kks": "00GNK70CQ001",
"lim": "5.5-9",
"unit": "-"
}
]
},
{
"name": "Bể nước thải sau xử lý (00GNB30BB001)",
"items": [
{
"id": "THAI_LOC_35",
"name": "Mực nước bể nước thải sau xử lý",
"kks": "00GNB30CL102",
"lim": "4800",
"unit": "mm"
}
]
},
{
"name": "Bơm nước thải sau xử lý (00GNB41/42AP001)",
"items": [
{
"id": "THAI_LOC_36",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GNB41CP152",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_LOC_37",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNB41CP504",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_38",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GNB42CP152",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_LOC_39",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GNB42CP504",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_40",
"name": "Lưu lượng đầu đẩy của bơm",
"kks": "00GNB41CF101",
"lim": "177",
"unit": "m³/h"
},
{
"id": "THAI_LOC_41",
"name": "Nhiệt độ nước đầu ra của bơm",
"kks": "00GNB41CT101",
"lim": "40",
"unit": "°C"
}
]
},
{
"name": "Bơm rửa ngược hệ thống xử lý nước thải (00GNB31/32AP001)",
"items": [
{
"id": "THAI_LOC_42",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GNB31CP152",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_LOC_43",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNB31CP504",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_44",
"name": "Nhiệt độ động cơ bơm A",
"kks": "00GNB31CT101",
"lim": "50",
"unit": "°C"
},
{
"id": "THAI_LOC_45",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GNB32CP152",
"lim": "0.3",
"unit": "Bar"
},
{
"id": "THAI_LOC_46",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GNB32CP504",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_47",
"name": "Nhiệt độ động cơ bơm B",
"kks": "00GNB32CT101",
"lim": "50",
"unit": "°C"
},
{
"id": "THAI_LOC_48",
"name": "Lưu lượng đầu đẩy của bơm",
"kks": "00GNB31CF101",
"lim": "177",
"unit": "m³/h"
}
]
},
{
"name": "Quạt sục khí rửa ngược cho tháp lọc 2 lớp (00GNB51/52AN001)",
"items": [
{
"id": "THAI_LOC_49",
"name": "Áp suất đầu thoát quạt sục khí A",
"kks": "00GNB51CP503",
"lim": "5",
"unit": "Bar"
},
{
"id": "THAI_LOC_50",
"name": "Áp suất đầu thoát quạt sục khí B",
"kks": "00GNB52CP503",
"lim": "5",
"unit": "Bar"
}
]
},
{
"name": "Bồn định lượng Axit (00GNN40BB001)",
"items": [
{
"id": "THAI_LOC_51",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN40CL101",
"lim": "1350",
"unit": "mm"
},
{
"id": "THAI_LOC_52",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN40CL501",
"lim": "1300",
"unit": "mm"
},
{
"id": "THAI_LOC_53",
"name": "Stroke bơm định lượng A",
"kks": "00GNN41AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_LOC_54",
"name": "Stroke bơm định lượng B",
"kks": "00GNN42AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng Caustic (00GNN30BB001)",
"items": [
{
"id": "THAI_LOC_55",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN30CL101",
"lim": "1250",
"unit": "mm"
},
{
"id": "THAI_LOC_56",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN30CL501",
"lim": "1200",
"unit": "mm"
},
{
"id": "THAI_LOC_57",
"name": "Nhiệt độ trong bồn",
"kks": "00GNN30CT101",
"lim": "40",
"unit": "°C"
},
{
"id": "THAI_LOC_58",
"name": "Stroke bơm định lượng A",
"kks": "00GNN31AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_LOC_59",
"name": "Stroke bơm định lượng B",
"kks": "00GNN32AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng NaOCl (00GNN70BB001)",
"items": [
{
"id": "THAI_LOC_60",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN70CL101",
"lim": "1250",
"unit": "mm"
},
{
"id": "THAI_LOC_61",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN70CL501",
"lim": "1200",
"unit": "mm"
},
{
"id": "THAI_LOC_62",
"name": "Stroke bơm định lượng A",
"kks": "00GNN71AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_LOC_63",
"name": "Stroke bơm định lượng B",
"kks": "00GNN72AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Hệ thống định lượng A-polymer (00GNN20BB001)",
"items": [
{
"id": "THAI_LOC_64",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN20CL101",
"lim": "900",
"unit": "mm"
},
{
"id": "THAI_LOC_65",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN20CL501",
"lim": "680",
"unit": "mm"
},
{
"id": "THAI_LOC_66",
"name": "Stroke bơm định lượng A",
"kks": "00GNN21AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_LOC_67",
"name": "Stroke bơm định lượng B",
"kks": "00GNN22AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Hệ thống định lượng Alum (00GNN20BB001)",
"items": [
{
"id": "THAI_LOC_68",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN10CL101",
"lim": "700",
"unit": "mm"
},
{
"id": "THAI_LOC_69",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN10CL501",
"lim": "480",
"unit": "mm"
},
{
"id": "THAI_LOC_70",
"name": "Stroke bơm định lượng A",
"kks": "00GNN11AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_LOC_71",
"name": "Stroke bơm định lượng B",
"kks": "00GNN12AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "EMS",
"items": [
{
"id": "THAI_LOC_72",
"name": "COD",
"kks": "",
"lim": "150",
"unit": "mg/L"
},
{
"id": "THAI_LOC_73",
"name": "TSS",
"kks": "",
"lim": "100",
"unit": "mg/L"
},
{
"id": "THAI_LOC_74",
"name": "pH",
"kks": "",
"lim": "5,5-9",
"unit": "-"
},
{
"id": "THAI_LOC_75",
"name": "Amoni (NH4+)",
"kks": "",
"lim": "10",
"unit": "mg/L"
},
{
"id": "THAI_LOC_76",
"name": "Nhiệt độ",
"kks": "",
"lim": "40",
"unit": "℃"
},
{
"id": "THAI_LOC_77",
"name": "DO",
"kks": "",
"lim": "10",
"unit": "mg/L"
}
]
},
{
"name": "Bơm chuyển bùn đặc (00GNS51/52AP001)",
"items": [
{
"id": "THAI_LOC_78",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNS51CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_79",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GNS52CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_80",
"name": "Lưu lượng đầu đẩy của bơm",
"kks": "00GNS51CF101",
"lim": "5",
"unit": "m³/h"
}
]
},
{
"name": "Bơm rửa băng tải (00GNS31/32AP001)",
"items": [
{
"id": "THAI_LOC_81",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNS31CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_82",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GNS32CP502",
"lim": "3",
"unit": "Bar"
},
{
"id": "THAI_LOC_83",
"name": "Chênh áp bộ lọc tự làm sạch",
"kks": "00GNS40CP151",
"lim": "",
"unit": "Bar"
}
]
},
{
"name": "Hệ thống định lượng C-polymer (00GNN60BB001)",
"items": [
{
"id": "THAI_LOC_84",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN60CL101",
"lim": "1150",
"unit": "mm"
},
{
"id": "THAI_LOC_85",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN60CL501",
"lim": "680",
"unit": "mm"
},
{
"id": "THAI_LOC_86",
"name": "Stroke bơm định lượng A",
"kks": "00GNN61AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_LOC_87",
"name": "Stroke bơm định lượng B",
"kks": "00GNN62AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bình khí nén (00GCX10/20BB001)",
"items": [
{
"id": "THAI_LOC_88",
"name": "Áp suất bình khí nén cho xử lý nước thải",
"kks": "00GCX20CP101",
"lim": "16",
"unit": "Bar"
}
]
},
{
"name": "Xử lý nước thải nhiễm dầu",
"items": [
{
"id": "THAI_LOC_89",
"name": "Mực bể nước thải nhiễm dầu",
"kks": "00GNK10C101",
"lim": "4800",
"unit": "mm"
},
{
"id": "THAI_LOC_90",
"name": "Mực bể chứa bùn dầu",
"kks": "00GNS10C101",
"lim": "1600",
"unit": "mm"
},
{
"id": "THAI_LOC_91",
"name": "Chỉ số dầu OIL sau xử lý",
"kks": "00GND21CQ101",
"lim": "12",
"unit": "ppm"
},
{
"id": "THAI_LOC_92",
"name": "Chênh áp bơm nước thải nhiễm dầu",
"kks": "00GNK11CP151",
"lim": "H ≥ 0,03",
"unit": "Mpa"
},
{
"id": "THAI_LOC_93",
"name": "Chênh áp bơm nước thải nhiễm dầu (00GNK12CP151)",
"kks": "00GNK12CP151",
"lim": "",
"unit": "Mpa"
}
]
},
{
"name": "Xử lý nước thải sinh hoạt",
"items": [
{
"id": "THAI_LOC_94",
"name": "Áp suất đầu thoát quạt sục khí cho bể đệm và bể cân bằng A",
"kks": "00GRK31CP502",
"lim": "3.6",
"unit": "Mpa"
},
{
"id": "THAI_LOC_95",
"name": "Áp suất đầu thoát quạt sục khí cho bể đệm và bể cân bằng B",
"kks": "00GRK32CP502",
"lim": "",
"unit": "Mpa"
},
{
"id": "THAI_LOC_96",
"name": "Mực nước bể đệm và bể cân bằng",
"kks": "00GRK20CL101",
"lim": "2800",
"unit": "mm"
},
{
"id": "THAI_LOC_97",
"name": "Áp suất đầu thoát bơm chuyển nước bể đệm và bể cân bằng sang bể kỵ khí A",
"kks": "00GRK21CP501",
"lim": "0.7",
"unit": "Mpa"
},
{
"id": "THAI_LOC_98",
"name": "Áp suất đầu thoát bơm chuyển nước bể đệm và bể cân bằng sang bể kỵ khí B",
"kks": "00GRK22CP501",
"lim": "",
"unit": "Mpa"
},
{
"id": "THAI_LOC_99",
"name": "Áp suất đầu thoát bơm chuyển nước bể thiếu khí về bể kỵ khí A",
"kks": "00GRK31CP501",
"lim": "0.3",
"unit": "Mpa"
},
{
"id": "THAI_LOC_100",
"name": "Áp suất đầu thoát bơm chuyển nước bể thiếu khí về bể kỵ khí B",
"kks": "00GRK32CP501",
"lim": "",
"unit": "Mpa"
},
{
"id": "THAI_LOC_101",
"name": "Áp suất đầu thoát quạt sục khí cho bể hiếu khí A",
"kks": "00GRK41CP502",
"lim": "2.8",
"unit": "Mpa"
},
{
"id": "THAI_LOC_102",
"name": "Áp suất đầu thoát quạt sục khí cho bể hiếu khí B",
"kks": "00GRK42CP502",
"lim": "2.8",
"unit": "Mpa"
},
{
"id": "THAI_LOC_103",
"name": "Chỉ số hàm lượng oxy hòa tan DO bể hiếu khí",
"kks": "00GRK70CQ101",
"lim": "H ≤ 10",
"unit": "ppm"
},
{
"id": "THAI_LOC_104",
"name": "Áp suất đầu thoát bơm chuyển nước bể hiếu khí về bể thiếu khí A",
"kks": "00GRK41CP501",
"lim": "4.5",
"unit": "Mpa"
},
{
"id": "THAI_LOC_105",
"name": "Áp suất đầu thoát bơm chuyển nước bể hiếu khí về bể thiếu khí B",
"kks": "00GRK42CP501",
"lim": "",
"unit": "Mpa"
},
{
"id": "THAI_LOC_106",
"name": "Mức bồn NaOCl",
"kks": "00GRN10CL101",
"lim": "850",
"unit": "mm"
},
{
"id": "THAI_LOC_107",
"name": "Mức bồn thanh đo mức",
"kks": "00GRN11CL501",
"lim": "800",
"unit": "mm"
},
{
"id": "THAI_LOC_108",
"name": "Áp suất đầu thoát bơm tuần hoàn bùn A",
"kks": "00GRK71CP501",
"lim": "7.5",
"unit": "Mpa"
},
{
"id": "THAI_LOC_109",
"name": "Áp suất đầu thoát bơm tuần hoàn bùn B",
"kks": "00GRK72CP501",
"lim": "",
"unit": "Mpa"
},
{
"id": "THAI_LOC_110",
"name": "Mực nước bể nước thải sau xử lý",
"kks": "00GRK50CL101",
"lim": "2650",
"unit": "mm"
},
{
"id": "THAI_LOC_111",
"name": "Áp suất đầu thoát bơm nước thải sau xử lý A",
"kks": "00GRK51CP501",
"lim": "4.5",
"unit": "Mpa"
},
{
"id": "THAI_LOC_112",
"name": "Áp suất đầu thoát bơm nước thải sau xử lý B",
"kks": "00GRK51CP501",
"lim": "",
"unit": "Mpa"
},
{
"id": "THAI_LOC_113",
"name": "Áp suất đầu thoát quạt sục khí cho bể chứa bùn A",
"kks": "00GRK51CP502",
"lim": "2.8",
"unit": "Mpa"
},
{
"id": "THAI_LOC_114",
"name": "Áp suất đầu thoát quạt sục khí cho bể chứa bùn B",
"kks": "00GRK52CP502",
"lim": "",
"unit": "Mpa"
},
{
"id": "THAI_LOC_115",
"name": "Mức bể chứa bùn đặc",
"kks": "00GRK60CL101",
"lim": "2600",
"unit": "mm"
},
{
"id": "THAI_LOC_116",
"name": "Áp suất đầu thoát bơm chuyển bùn đặc",
"kks": "00GRK61CP501",
"lim": "0.1",
"unit": "Mpa"
},
{
"id": "THAI_LOC_117",
"name": "Lưu lượng nước thải sinh hoạt sau xử lý về bơm xả nước thải",
"kks": "00GRK51CF101",
"lim": "5",
"unit": "m³/h"
}
]
},
{
"name": "Bơm cấp nước thải nhiễm than (03GMG81AP001/03GMG81AP002/03GMG81AP003)",
"items": [
{
"id": "THAI_LOC_118",
"name": "Áp suất đầu thoát bơm A",
"kks": "03GMG81AP001",
"lim": "1",
"unit": "Bar"
},
{
"id": "THAI_LOC_119",
"name": "Áp suất đầu thoát bơm B",
"kks": "03GMG81AP002",
"lim": "1",
"unit": "Bar"
},
{
"id": "THAI_LOC_120",
"name": "Áp suất đầu thoát bơm C",
"kks": "03GMG81AP003",
"lim": "1",
"unit": "Bar"
}
]
},
{
"name": "Hệ thống lắng",
"items": [
{
"id": "THAI_LOC_121",
"name": "Lưu lượng đầu vào hệ thống",
"kks": "00GND11CF101",
"lim": "960",
"unit": "m³/h"
},
{
"id": "THAI_LOC_122",
"name": "Độ pH đầu vào nước thải nhiễm than",
"kks": "00GND10CQ101",
"lim": "6-9",
"unit": "-"
},
{
"id": "THAI_LOC_123",
"name": "Mực nước bể lắng",
"kks": "00GNB40AT001",
"lim": "4000",
"unit": "mm"
},
{
"id": "THAI_LOC_124",
"name": "Độ pH bể lắng",
"kks": "00GND40CQ101",
"lim": "6.5-8.5",
"unit": "-"
}
]
},
{
"name": "Bơm chuyển bùn bể lắng (00GNS13/14AP001)",
"items": [
{
"id": "THAI_LOC_125",
"name": "Áp suất đầu hút bơm A",
"kks": "00GNS13CP501",
"lim": "1",
"unit": "Bar"
},
{
"id": "THAI_LOC_126",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GNS13CP502",
"lim": "5",
"unit": "Bar"
},
{
"id": "THAI_LOC_127",
"name": "Áp suất đầu hút bơm B",
"kks": "00GNS14CP501",
"lim": "1",
"unit": "Bar"
},
{
"id": "THAI_LOC_128",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GNS14CP502",
"lim": "5",
"unit": "Bar"
},
{
"id": "THAI_LOC_129",
"name": "Lưu lượng bơm chuyển bùn",
"kks": "00GNS13AP001 / 00GNS13AP002",
"lim": "85",
"unit": "m³/h"
}
]
},
{
"name": "Bể sau lắng (00GNB20BB001)",
"items": [
{
"id": "THAI_LOC_130",
"name": "Mực nước bể sau lắng",
"kks": "00GNK51BB001",
"lim": "2900",
"unit": "mm"
}
]
},
{
"name": "Bơm sau lắng (00GMG83/84AP001)",
"items": [
{
"id": "THAI_LOC_131",
"name": "Chênh áp lọc thô đầu vào bơm A",
"kks": "00GMG83CP101",
"lim": "0.1",
"unit": "Bar"
},
{
"id": "THAI_LOC_132",
"name": "Áp suất đầu vào bơm A",
"kks": "00GMG83CP501",
"lim": "1.5",
"unit": "Bar"
},
{
"id": "THAI_LOC_133",
"name": "Áp suất đầu thoát bơm A",
"kks": "00GMG83CP502",
"lim": "13.5",
"unit": "Bar"
},
{
"id": "THAI_LOC_134",
"name": "Chênh áp lọc thô đầu vào bơm B",
"kks": "00GMG84CP101",
"lim": "0.1",
"unit": "Bar"
},
{
"id": "THAI_LOC_135",
"name": "Áp suất đầu vào bơm B",
"kks": "00GMG84CP501",
"lim": "1.5",
"unit": "Bar"
},
{
"id": "THAI_LOC_136",
"name": "Áp suất đầu thoát bơm B",
"kks": "00GMG84CP502",
"lim": "13.5",
"unit": "Bar"
},
{
"id": "THAI_LOC_137",
"name": "Lưu lượng đầu đẩy của bơm",
"kks": "00GMG83AP001 / 00GMG84AP001",
"lim": "640",
"unit": "m³/h"
}
]
},
{
"name": "Bồn định lượng Axit (00GNN11BB001)",
"items": [
{
"id": "THAI_LOC_138",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN11CL101",
"lim": "2150",
"unit": "mm"
},
{
"id": "THAI_LOC_139",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN11CL101",
"lim": "1850",
"unit": "mm"
},
{
"id": "THAI_LOC_140",
"name": "Stroke bơm định lượng A",
"kks": "00GNN14AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_LOC_141",
"name": "Stroke bơm định lượng B",
"kks": "00GNN15AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Hệ thống định lượng A-polymer (00GNN50BB001)",
"items": [
{
"id": "THAI_LOC_142",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN50CL101",
"lim": "1350",
"unit": "mm"
},
{
"id": "THAI_LOC_143",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN50CL501",
"lim": "1300",
"unit": "mm"
},
{
"id": "THAI_LOC_144",
"name": "Stroke bơm định lượng A",
"kks": "00GNN44AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_LOC_145",
"name": "Stroke bơm định lượng B",
"kks": "00GNN45AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng Caustic (00GNN21BB001)",
"items": [
{
"id": "THAI_LOC_146",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN30CL101",
"lim": "3800",
"unit": "mm"
},
{
"id": "THAI_LOC_147",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN30CL101",
"lim": "3500",
"unit": "mm"
},
{
"id": "THAI_LOC_148",
"name": "Stroke bơm định lượng A",
"kks": "00GNN26AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_LOC_149",
"name": "Stroke bơm định lượng B",
"kks": "00GNN27AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Hệ thống định lượng Alum (00GNN23BB001)",
"items": [
{
"id": "THAI_LOC_150",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN23CL101",
"lim": "2800",
"unit": "mm"
},
{
"id": "THAI_LOC_151",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN23CL101",
"lim": "2500",
"unit": "mm"
},
{
"id": "THAI_LOC_152",
"name": "Stroke bơm định lượng A",
"kks": "00GNN36AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_LOC_153",
"name": "Stroke bơm định lượng B",
"kks": "00GNN37AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng Liquid Chelate (00GNN51BB001)",
"items": [
{
"id": "THAI_LOC_154",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN51CL101",
"lim": "1200",
"unit": "mm"
},
{
"id": "THAI_LOC_155",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN51CL101",
"lim": "1200",
"unit": "mm"
},
{
"id": "THAI_LOC_156",
"name": "Stroke bơm định lượng A",
"kks": "00GNN51AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_LOC_157",
"name": "Stroke bơm định lượng B",
"kks": "00GNN53AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "Bồn định lượng NaOCl (00GNN61BB001)",
"items": [
{
"id": "THAI_LOC_158",
"name": "Mức bồn đồng hồ đo điện tử",
"kks": "00GNN61CL101",
"lim": "2000",
"unit": "mm"
},
{
"id": "THAI_LOC_159",
"name": "Mức bồn thanh đo mức",
"kks": "00GNN61CL501",
"lim": "1850",
"unit": "mm"
},
{
"id": "THAI_LOC_160",
"name": "Stroke bơm định lượng A",
"kks": "00GNN64AP001",
"lim": "100",
"unit": "%"
},
{
"id": "THAI_LOC_161",
"name": "Stroke bơm định lượng B",
"kks": "00GNN65AP001",
"lim": "100",
"unit": "%"
}
]
},
{
"name": "EMS",
"items": [
{
"id": "THAI_LOC_162",
"name": "COD",
"kks": "",
"lim": "150",
"unit": "mg/L"
},
{
"id": "THAI_LOC_163",
"name": "TSS",
"kks": "",
"lim": "100",
"unit": "mg/L"
},
{
"id": "THAI_LOC_164",
"name": "pH",
"kks": "",
"lim": "5,5-9",
"unit": "-"
},
{
"id": "THAI_LOC_165",
"name": "Amoni (NH4+)",
"kks": "",
"lim": "10",
"unit": "mg/L"
}
]
}
]
}
];
