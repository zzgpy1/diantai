// 发布版用 windows 子系统，避免带一个黑控制台窗口
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    diantai_lib::run()
}
