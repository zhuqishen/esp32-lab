// 四个独立 ESP-IDF 工程。包内文件路径相对工程根目录。
(() => {
  'use strict';
  const lineC=['USB-C 数据线',1,6,18,'要有数据线芯。转串口与原生 USB 的用途不同，按接线表选口。'];
  const kit=['小面包板和跳线',1,7,16,'170 孔面包板配 10～15 cm 公对母、母对母杜邦线。开发板放在旁边。'];
  const switches=['两脚常开瞬时按钮',2,0.5,2,'每人或每条车道一个。松开断路、按下导通，选插脚式。'];
  const price=['乐鑫 · 开发板样品参考价','https://www.espressif.com/zh-hans/products/devkits'];
  const guide=(chip,board)=>['乐鑫 · 开发板接线指南','https://docs.espressif.com/projects/esp-dev-kits/zh_CN/latest/esp32'+chip+'/'+board+'/user_guide.html'];
  const ref=(chip,topic,path,ver='5.5.3')=>['乐鑫 · '+topic,'https://docs.espressif.com/projects/esp-idf/en/v'+ver+'/esp32'+chip+'/'+path+'.html'];
  const setup=(name,target,ver='5.5.3')=>['准备完整工程','用乐鑫安装管理器安装 ESP-IDF '+ver+' 和对应工具链。把示例包解压到不含空格的英文路径，打开该版本的 ESP-IDF PowerShell，进入同时含 CMakeLists.txt 和 main 文件夹的 '+name+' 工程目录。运行 idf.py --version 核对版本，再运行 idf.py set-target esp32'+target+'。'];
  const flash='运行 idf.py build。插上数据线，从设备管理器找出新增的端口。把 COM5 换成实际端口，运行 idf.py -p COM5 flash monitor。按 Ctrl+] 退出监视器。';
  function project(name,requires,config,code,dependencies=''){
    const files=[
      {name:'CMakeLists.txt',code:'cmake_minimum_required(VERSION 3.22)\ninclude($ENV{IDF_PATH}/tools/cmake/project.cmake)\nproject('+name+')\n'},
      {name:'sdkconfig.defaults',code:config.trim()+'\n'},
      {name:'main/CMakeLists.txt',code:'idf_component_register(SRCS "'+name+'.c" INCLUDE_DIRS "."'+(requires?'\n    PRIV_REQUIRES '+requires:'')+')\n'},
      {name:'main/'+name+'.c',code:code.trim()+'\n'}
    ];
    if(dependencies) files.push({name:'main/idf_component.yml',code:'dependencies:\n'+dependencies.trimEnd()+'\n'});
    return files;
  }
  Object.assign(window.PROJECTS,{
    race:{
      board:'c2',title:'双人抢答裁判',summary:'两个人各守一只按钮。看见绿灯才准出手，抢跑送对方一分。彩灯逐次报分，先到三分获胜。',
      level:'进阶',time:'50 分钟',stack:'ESP-IDF 5.5.3 · GPIO / esp_timer',
      bom:[
        ['ESP8684-DevKitM-1-H4X · v1.1',1,60,80,'选三线共阳 RGB 版本。旧版单线灯不适用。'],
        switches,kit,['Micro-USB 数据线',1,5,15,'选能传数据的 Micro-B 插头。']
      ],
      wires:[
        ['GPIO2 · J1-4','A 按钮一端','A 用红色跳线。输入开启内部上拉。'],
        ['GPIO3 · J1-5','B 按钮一端','B 用蓝色跳线。按键两个脚插在不同连通排。'],
        ['GND · J1-6','两个按钮的另一端','先用一根线接到面包板的空排，再把两个回路线接入这一排。'],
        ['GPIO0、1、8','板载 RGB 灯','分别是红、绿、蓝，低电平亮。无需外接，启动时保持 GPIO8 空闲。'],
        ['Micro-USB','电脑 USB','供电、烧录、查看反应时间。']
      ],
      steps:[
        ['安装按钮','断电接线，两个开关只把对应输入接到地。先约定左边红方 A、右边蓝方 B。'],
        setup('race','c2'),
        ['核对模组晶振','运行 idf.py menuconfig，按 / 搜索 XTAL_FREQ_26，确认是 y。默认配置使用 26 MHz 晶振和 1 kHz 系统节拍，按 Q 退出。'],
        ['开局',flash+' 两人松手。黄灯亮 1.5～4 秒后变绿，绿灯亮起后有 5 秒抢答。'],
        ['判分','黄灯抢跑给对手一分。绿灯后先按得一分。两次有效按下相差不超过 10 ms 算平局，超时也不计分。持续按住至少 30 ms 方便消抖。'],
        ['看懂灯光','裁判先亮本轮得分方的颜色，平局亮白。随后先闪红再闪蓝，闪几次代表几分，零分不闪。先到三分的一方常亮两秒，自动清分。双方松手后开下一轮。']
      ],
      files:project('race','esp_driver_gpio esp_timer esp_hw_support',`CONFIG_XTAL_FREQ_26=y
CONFIG_ESPTOOLPY_FLASHSIZE_4MB=y
CONFIG_FREERTOS_HZ=1000`,String.raw`
#include <stdio.h>
#include <stdint.h>
#include "driver/gpio.h"
#include "esp_timer.h"
#include "esp_random.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

enum { R=1, G=2, B=4 };
static const gpio_num_t key[] = {GPIO_NUM_2, GPIO_NUM_3};
static const int color[] = {R, B};
static int64_t ms(void) { return esp_timer_get_time()/1000; }
static void sleep_ms(int t) { vTaskDelay(pdMS_TO_TICKS(t)); }
static void light(int c) {
    gpio_set_level(0, !(c & R));
    gpio_set_level(1, !(c & G));
    gpio_set_level(8, !(c & B));
}

void app_main(void) {
    gpio_config_t in = {.pin_bit_mask=(1ULL<<2)|(1ULL<<3),
        .mode=GPIO_MODE_INPUT, .pull_up_en=GPIO_PULLUP_ENABLE};
    gpio_config_t out = {.pin_bit_mask=1ULL|2ULL|(1ULL<<8), .mode=GPIO_MODE_OUTPUT};
    ESP_ERROR_CHECK(gpio_config(&in));
    ESP_ERROR_CHECK(gpio_config(&out));
    int score[2] = {0,0};
    while (1) {
        light(0);
        puts("Release A and B");
        int stable=0;
        while (stable<10) {
            stable = gpio_get_level(key[0]) && gpio_get_level(key[1]) ? stable+1 : 0;
            sleep_ms(5);
        }
        light(R|G);
        int64_t go=ms()+1500+esp_random()%2501;
        int64_t start[2]={-1,-1}, hit[2]={-1,-1};
        int64_t first=-1;
        int green=0;
        for (;;) {
            int64_t now=ms();
            if (!green && now>=go) { light(G); go=now; green=1; }
            // 连续低电平 8 ms 才算按下，成绩取这次稳定按下的起点。
            for (int i=0;i<2;i++) {
                if (hit[i]>=0) continue;
                if (gpio_get_level(key[i])) start[i]=-1;
                else if (start[i]<0) start[i]=now;
                else if (now-start[i]>=8 && start[i]<go+5000) {
                    hit[i]=start[i];
                    if (first<0 || hit[i]<first) first=hit[i];
                }
            }
            // 等待第二位玩家的 10 ms 平局窗口及消抖时间。
            if ((first>=0 && now>=first+20) || (first<0 && now>=go+5010)) break;
            vTaskDelay(1);
        }
        int winner=-1;
        if (first<0) puts("TIMEOUT");
        else if (hit[0]>=0 && hit[1]>=0 && hit[0]<=first+10 && hit[1]<=first+10)
            puts("TIE");
        else {
            int who = hit[0]==first ? 0 : 1;
            winner=first<go ? 1-who : who;
            score[winner]++;
            if (first<go) printf("%c FALSE START\n",'A'+who);
            else printf("%c %d ms\n",'A'+who,(int)(first-go));
        }
        printf("A %d : %d B\n",score[0],score[1]);
        light(winner<0 ? R|G|B : color[winner]);
        sleep_ms(650);
        light(0);
        for (int i=0;i<2;i++) {
            sleep_ms(350);
            for (int n=0;n<score[i];n++) {
                light(color[i]); sleep_ms(180); light(0); sleep_ms(180);
            }
        }
        if (winner>=0 && score[winner]==3) {
            printf("%c WINS\n",'A'+winner);
            light(color[winner]); sleep_ms(2000);
            score[0]=score[1]=0;
        }
    }
}
`),
      test:['黄灯时 A 先按，串口应显示 A FALSE START，蓝方加一分。','绿灯时仅 A 先按，串口显示反应毫秒数与更新后的比分。按住不松不会重复得分。','两人都不按，五秒后出现 TIMEOUT。先到三分后再开局，分数重新计算。'],
      fix:[['一直提示 Release','拔掉两根输入跳线。如果能开局，检查按钮两脚是否插在同一连通排。'],['灯色和预期相反','检查板卡版本，v1.1 是共阳极，低电平点亮。不要用首版可寻址灯的例程。'],['串口乱码','核对 esp32c2 目标、26 MHz 晶振以及监视器端口。']],
      extra:'把三分制改成五分制，为 A、B 分别统计有效反应的平均值。平局和抢跑不计入平均值。',
      sources:[guide('c2','esp8684-devkitm-1'),['乐鑫 · v1.1 原理图','https://dl.espressif.com/dl/schematics/esp8684-devkitm-1-schematics_V1.1.pdf'],['乐鑫 · 模组晶振','https://documentation.espressif.com/esp8684-mini-1_mini-1u_datasheet_cn.pdf'],ref('c2','GPIO 配置','api-reference/peripherals/gpio'),ref('c2','计时器','api-reference/system/esp_timer'),price]
    },
    parking:{
      board:'s31',title:'车库空位指示器',summary:'给玩具车库做一块停车指示牌。进一辆按一次入口，出一辆按一次出口，彩灯提示快满或满位，串口显示剩余数量。',
      level:'进阶',time:'55 分钟',stack:'ESP-IDF 6.1.x · GPIO / RMT / led_strip',
      bom:[
        ['ESP32-S31-Function-CoreBoard-1',1,149,220,'选配有 ESP32-S31-WROOM-3、J2 已焊排针的核心板。'],
        switches,kit,lineC
      ],
      wires:[
        ['GPIO3 · J2-10','入口按键一端','正面 USB-C 朝下，在靠板边的偶数排从左数第 5 个位置。'],
        ['GPIO2 · J2-7','出口按键一端','内侧奇数排从左数第 4 个位置。'],
        ['G · J2-8','两个按键的另一端','偶数排第 4 个位置。两个常开按钮共地，按下输入变低。'],
        ['GPIO60 · J2-6','板载 RGB 灯','已连接，无需插线。不要改变该启动配置脚的上电电平。'],
        ['USB to UART','电脑 USB','用 USB 转串口的 Type-C 接口烧录，读取车位数。']
      ],
      steps:[
        ['装一个桌面车库','在纸板上画四格车位。断电接线，在两个按键旁分别贴 IN、OUT 标签。这里只用按钮模拟车辆通行，不连接真实车库的闸机。'],
        setup('parking','s31','6.1.1'),
        ['确认目标和依赖','若工具提示目标不可用，运行 idf.py --list-targets，确认有 esp32s31。首次配置需联网，组件管理器会按 main/idf_component.yml 获取 led_strip 3.1.1。'],
        ['看空位',flash+' 空库启动时绿灯亮，串口 FREE 4/4。每次按住约 0.1 秒再松开，入口减一个空位，出口加一个。'],
        ['校正计数','两个按键都松开，再同时按住两秒即可回到四个空位。程序在松手时确认单键操作。两键重叠但不足两秒时取消这次操作。重启也按空库处理。']
      ],
      files:project('parking','esp_driver_gpio esp_timer',`CONFIG_ESPTOOLPY_FLASHSIZE_16MB=y
CONFIG_FREERTOS_HZ=1000`,String.raw`
#include <stdio.h>
#include <stdint.h>
#include "driver/gpio.h"
#include "esp_timer.h"
#include "led_strip.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

enum { CAPACITY=4, IN_KEY=3, OUT_KEY=2, RGB=60 };
static led_strip_handle_t led;
static int keys(void) {
    return (!gpio_get_level(IN_KEY) ? 1 : 0) |
           (!gpio_get_level(OUT_KEY) ? 2 : 0);
}
static void show(int free_slots, const char *event) {
    int red = free_slots<2 ? 28 : 0;
    int green = free_slots==0 ? 0 : (free_slots==1 ? 10 : 22);
    ESP_ERROR_CHECK(led_strip_set_pixel(led,0,red,green,0));
    ESP_ERROR_CHECK(led_strip_refresh(led));
    printf("%s | FREE %d/%d\n", event, free_slots, CAPACITY);
}

void app_main(void) {
    gpio_config_t cfg = {.pin_bit_mask=(1ULL<<IN_KEY)|(1ULL<<OUT_KEY),
        .mode=GPIO_MODE_INPUT, .pull_up_en=GPIO_PULLUP_ENABLE};
    ESP_ERROR_CHECK(gpio_config(&cfg));
    led_strip_config_t strip={.strip_gpio_num=RGB, .max_leds=1};
    led_strip_rmt_config_t rmt={.resolution_hz=10000000};
    ESP_ERROR_CHECK(led_strip_new_rmt_device(&strip,&rmt,&led));
    int spaces=CAPACITY, pending=0, prev=0, stable=0;
    int64_t changed=esp_timer_get_time(), both_since=0;
    int reset_done=0;
    show(spaces,"READY");
    for (;;) {
        vTaskDelay(pdMS_TO_TICKS(10));
        int raw=keys();
        int64_t now=esp_timer_get_time();
        if (raw!=prev) { prev=raw; changed=now; }
        if (now-changed<30000) continue;
        if (raw!=stable) {
            stable=raw;
            if (stable) {
                // 松开前合并两键，双键复位不会先扣掉一个空位。
                pending |= stable;
                if (stable==3) both_since=now;
            } else {
                if (pending==1) {
                    if (spaces>0) show(--spaces,"IN");
                    else show(spaces,"FULL");
                } else if (pending==2) {
                    if (spaces<CAPACITY) show(++spaces,"OUT");
                    else show(spaces,"EMPTY");
                } else if (pending==3 && !reset_done) show(spaces,"CANCEL");
                pending=0;
                reset_done=0;
            }
        }
        if (stable==3 && !reset_done && now-both_since>=2000000) {
            spaces=CAPACITY;
            show(spaces,"RESET");
            reset_done=1;
        }
    }
}
`,'  espressif/led_strip: "3.1.1"'),
      test:['从空库连续按三次入口，剩余 1 位，绿灯转橙。再按一次，剩余 0 位，红灯亮。','满位继续按入口显示 FULL，数量仍为 0。按出口后回到 1 位。','同时按住两秒显示 RESET，松开仍是 4 位。空库按出口显示 EMPTY。'],
      fix:[['灯亮但没有日志','确认接 USB to UART 口，选择该口的 COM 号。重新复位查看 READY。'],['一次按键不计数','按下和松开都需稳定至少 30 ms。若同时触发两路会取消单次操作，检查是否把两个信号接到同一排。'],['找不到 led_strip.h','确认 main/idf_component.yml 随工程解压，并联网执行 idf.py reconfigure 后重建。']],
      extra:'把 CAPACITY 改为 6，给纸板多画两格。要接传感器，可用两条独立车道的常开无源触点代替按钮，再加入遮挡过久的提示。',
      sources:[guide('s31','esp32-s31-function-coreboard-1'),ref('s31','GPIO','api-reference/peripherals/gpio','6.1.1'),ref('s31','RMT 外设','api-reference/peripherals/rmt','6.1.1'),['乐鑫 · led_strip 组件','https://components.espressif.com/components/espressif/led_strip'],['乐鑫 · 彩灯初始化示例','https://github.com/espressif/esp-idf/blob/v6.1.1/examples/get-started/blink/main/blink_example_main.c'],price]
    },
    rain:{
      board:'c61',title:'接水盘满水提醒器',summary:'用浮球开关看守接水盘。水位高时 OLED 闪动，水位回落后还会保留提醒，按下确认键才恢复正常。',
      level:'进阶',time:'65 分钟',stack:'ESP-IDF 5.5.3 · GPIO / I²C / SSD1306',
      bom:[
        ['ESP32-C61-DevKitC-1-N8R2 · v2.0',1,70,90,'选 C61，使用 J1、J3 新排针布局。'],
        ['两线常开浮球开关',1,8,20,'选低水位断开、浮起闭合的无源干接点，带绝缘引线和固定夹。避开需要外接电源的模块。'],
        ['SSD1306 OLED · 128×64',1,12,25,'四针 I²C、3.3 V 供电，带板载上拉和复位电路，地址 0x3C。'],
        ['常开按钮',1,0.5,2,'两脚瞬时开关，用于确认。'],kit,lineC
      ],
      wires:[
        ['3V3 · J1-1','OLED VCC','按屏幕丝印核对电源极性。'],
        ['G · J1-15','公共地','面包板接地排同时连接 OLED GND、浮球一根线和按钮一端。'],
        ['GPIO22 · J3-6','OLED SDA','数据线，模块带上拉到 3.3 V。'],
        ['GPIO23 · J3-5','OLED SCL','时钟线，100 kHz。'],
        ['GPIO24 · J3-4','浮球另一根线','内部上拉，浮起后触点接地。禁止接入外部电压。'],
        ['GPIO29 · J1-10','确认键另一端','内部上拉，短按拉低。'],
        ['USB-to-UART','电脑 USB','只在干燥的桌面上调试。']
      ],
      steps:[
        ['先做无水实验','断电完成接线。用手移动浮球确认上下方向，第一次也可用另一个常开按钮模拟浮球。让开发板、插头和所有接头远离水。'],
        setup('rain','c61'),
        ['烧录',flash+' 默认屏幕地址为 0x3C。若实际为 0x3D，修改 main/rain.c 的 OLED_ADDR 再构建。'],
        ['测试持续高水位','抬起浮球至少一秒，屏幕显示 WET! 并每半秒切换黑白。按确认键也不会清掉正在发生的告警。'],
        ['排水后确认','放下浮球一秒，CHECK 会一直保留。检查并清空水盘，再短按确认键恢复 OK。实际演示只让防水浮球接触水，固定在溢流线下方，主板放在干燥高处。切勿连接市电或直接控制水泵。']
      ],
      files:project('rain','esp_driver_gpio esp_driver_i2c esp_timer',`CONFIG_ESPTOOLPY_FLASHSIZE_8MB=y
CONFIG_FREERTOS_HZ=1000`,String.raw`
#include <stdio.h>
#include <stdint.h>
#include <string.h>
#include "driver/gpio.h"
#include "driver/i2c_master.h"
#include "esp_timer.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

enum { FLOAT_PIN=24, ACK=29, OLED_ADDR=0x3C };
enum { OK, WET, CHECK };
static i2c_master_dev_handle_t display;
static uint8_t frame[1025]={0x40};
static const char *words[]={"OK","WET!","CHECK"};
static void send(const uint8_t *p, size_t n) {
    ESP_ERROR_CHECK(i2c_master_transmit(display,p,n,500));
}
static void start_display(void) {
    i2c_master_bus_config_t b={.i2c_port=I2C_NUM_0,.sda_io_num=22,
        .scl_io_num=23,.clk_source=I2C_CLK_SRC_DEFAULT,.glitch_ignore_cnt=7};
    i2c_master_bus_handle_t bus;
    ESP_ERROR_CHECK(i2c_new_master_bus(&b,&bus));
    i2c_device_config_t dev={.dev_addr_length=I2C_ADDR_BIT_LEN_7,
        .device_address=OLED_ADDR,.scl_speed_hz=100000};
    ESP_ERROR_CHECK(i2c_master_bus_add_device(bus,&dev,&display));
    vTaskDelay(pdMS_TO_TICKS(120));
    const uint8_t init[]={0,0xAE,0xD5,0x80,0xA8,63,0xD3,0,0x40,0x8D,
        0x14,0x20,0,0xA1,0xC8,0xDA,0x12,0x81,0x6F,0xD9,0xF1,0xDB,
        0x40,0xA4,0xA6,0xAF};
    send(init,sizeof(init));
}
static void draw(int state) {
    // 5×7 字形，每个字节表示一列，最低位在上。
    static const char letters[]="OKWET!CH";
    static const uint8_t font[][5]={
        {62,65,65,65,62},{127,8,20,34,65},{63,64,56,64,63},{127,73,73,73,65},
        {1,1,127,1,1},{0,0,95,0,0},{62,65,65,65,34},{127,8,8,8,127}
    };
    memset(frame+1,0,sizeof(frame)-1);
    const char *s=words[state];
    int left=66-12*(int)strlen(s);
    for (int i=0;s[i];i++) {
        int glyph=(int)(strchr(letters,s[i])-letters);
        for (int x=0;x<20;x++) for (int y=0;y<28;y++) {
            int py=18+y, px=left+i*24+x;
            if (font[glyph][x/4] & (1u<<(y/4)))
                frame[1+(py/8)*128+px] |= 1u<<(py%8);
        }
    }
    const uint8_t window[]={0,0xA6,0x21,0,127,0x22,0,7};
    send(window,sizeof(window));
    send(frame,sizeof(frame));
    puts(s);
}
void app_main(void) {
    gpio_config_t pins={.pin_bit_mask=(1ULL<<FLOAT_PIN)|(1ULL<<ACK),
        .mode=GPIO_MODE_INPUT,.pull_up_en=GPIO_PULLUP_ENABLE};
    ESP_ERROR_CHECK(gpio_config(&pins));
    start_display();
    int state=OK, last=-1, raw=-1, key=0, inverted=0;
    int64_t changed=0, blink=0;
    for (;;) {
        int64_t now=esp_timer_get_time()/1000;
        int high=!gpio_get_level(FLOAT_PIN);
        if (raw!=high) { raw=high; changed=now; }
        if (now-changed>=1000) {
            if (high) state=WET;
            else if (state==WET) state=CHECK;
        }
        if (gpio_get_level(ACK)) key=0;
        else if (key<4) key++;
        if (key==3 && !high && state==CHECK && last==CHECK) state=OK;
        if (last!=state) {
            last=state;
            draw(state);
            inverted=0;
            blink=now;
        } else if (state==WET && now-blink>=500) {
            inverted=!inverted;
            const uint8_t cmd[]={0,inverted?0xA7:0xA6};
            send(cmd,sizeof(cmd));
            blink=now;
        }
        vTaskDelay(pdMS_TO_TICKS(20));
    }
}
`),
      test:['低水位显示 OK。快速拨一下浮球再放下，不应触发告警。','抬起超过一秒出现 WET!，高水位时按键无效。','恢复低位一秒后显示 CHECK，短按确认键恢复 OK。重新上电会丢失历史提示。'],
      fix:[['屏幕全黑或 I²C 报错','核对 SDA、SCL、公共地和 7 位地址。8 位写地址 0x78 对应 0x3C。确认购买的是 SSD1306。'],['提示逻辑反了','断电断开浮球，用万用表通断档确认低位断开、高位导通。按产品说明调整浮球方向。'],['总显示 OK','用按钮模拟 GPIO24 与 G 短接两秒。如果能够报警，检查浮球是否卡住或引线断路。']],
      extra:'记录每次高水位持续了多少秒，等确认时打印到串口。常开开关断线和低水位表现相同，这套练习不能替代防溢保护装置。',
      sources:[guide('c61','esp32-c61-devkitc-1'),ref('c61','I²C 主机','api-reference/peripherals/i2c'),ref('c61','GPIO','api-reference/peripherals/gpio'),['SSD1306 · 指令表','https://cdn-shop.adafruit.com/datasheets/SSD1306.pdf'],['得捷 · C61 样板价格','https://www.digikey.cn/zh/products/detail/espressif-systems/ESP32-C61-DEVKITC-1-N8R2/26763163']]
    },
    sketch:{
      board:'p4',title:'六色触屏彩绘板',summary:'在七英寸触摸屏上画一张明信片。切换六种颜色和两种笔宽，画错了擦掉一小块，或整张重来。',
      level:'挑战',time:'100 分钟',stack:'ESP-IDF 5.5.3 · ESP-BSP / LVGL 9.3',
      bom:[
        ['ESP32-P4-Function-EV-Board v1.5.2 屏幕套装',1,399,500,'仅针对这款板及配套的 7 英寸 EK79007 1024×600 屏、GT911 触控、适配板、反向排线和铜柱。旧版库存价另询，预算参考同系列 P4X 套装。'],
        ['母对母杜邦线',2,0.5,2,'连接背光与复位。'],lineC,
        ['转接板 USB 电源线',1,5,15,'选与 LCD 适配板 J1 匹配的插头。'],
        ['5 V USB 电源',1,15,35,'按套装电流要求为屏幕单独供电。']
      ],
      wires:[
        ['主板 MIPI DSI','LCD 适配板 J3','断电后插入 15 针反向排线，金属触点在两端的不同面。不要插到 CSI。'],
        ['GPIO26 · J1-31','适配板 J6 · PWM','背光控制信号。主板 USB FS 口留空。'],
        ['GPIO27 · J1-38','适配板 J6 · RST_LCD','屏幕复位信号。'],
        ['适配板 J1','独立 5 V USB 电源','单独供电时不用另接两板之间的 5V 和 GND 跳线。'],
        ['USB Serial/JTAG','电脑 USB','给 P4 主板供电、烧录与调试。']
      ],
      steps:[
        ['确认屏幕和芯片版本','工程默认使用 v1.x 芯片、P4-Function-EV-Board v1.5.2 及 1024×600 屏。请先核对型号。P4X v1.6 使用不同芯片修订版，不能原样使用这份默认配置。'],
        ['固定两块板','拔掉所有线，关闭主板开关。用铜柱固定主板，打开排线锁扣，将触点对准金属簧片，平行插到底后锁紧，最后接两根控制线。'],
        setup('sketch','p4'),
        ['检查依赖','首次配置联网下载 ESP-BSP 和 LVGL。运行 idf.py menuconfig，确认 Board Support Package → Display 为 1024×600 EK79007，启用了外部 PSRAM 和 LV_USE_CANVAS。按 Q 退出。'],
        ['点亮画板','先给屏幕适配板供电，再把主板开关拨到 ON。'+flash+' 若刚手动进过下载模式，松开 BOOT 再按 RESET。'],
        ['画一张小卡片','点色块选笔，选 18 画大色块，选 6 写字。ERASE 使用 32 像素白色擦头，再点任一颜色即可继续画。CLEAR 会立即清空画布。画面只在内存中，断电前可拍照留念。']
      ],
      files:project('sketch','',`CONFIG_ESP32P4_SELECTS_REV_LESS_V3=y
CONFIG_ESP32P4_REV_MIN_100=y
CONFIG_ESP_CONSOLE_USB_SERIAL_JTAG=y
CONFIG_ESPTOOLPY_FLASHSIZE_16MB=y
CONFIG_PARTITION_TABLE_SINGLE_APP_LARGE=y
CONFIG_SPIRAM=y
CONFIG_SPIRAM_MODE_HEX=y
CONFIG_FREERTOS_HZ=1000
CONFIG_BSP_LCD_TYPE_1024_600=y
CONFIG_LV_USE_CLIB_MALLOC=y
CONFIG_LV_USE_CLIB_SPRINTF=y
CONFIG_LV_USE_CLIB_STRING=y
CONFIG_LV_FONT_MONTSERRAT_28=y
CONFIG_LV_USE_CANVAS=y
CONFIG_LV_BUILD_EXAMPLES=n`,String.raw`
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include "esp_heap_caps.h"
#include "bsp/esp-bsp.h"
#include "lvgl.h"

enum { W=1024, H=500, TOP=100 };
static const uint32_t palette[]={0x17202A,0xE44545,0xF5B82E,0x15966B,0x2878DF,0x8948D8};
static uint16_t *pixels;
static lv_obj_t *paper, *tools[10];
static int ink=0, width=6, erase=0, last_x=-1, last_y=-1;

static void clear_paper(void) {
    memset(pixels,0xff,W*H*sizeof(*pixels));
    lv_obj_invalidate(paper);
}
static void select_tool(lv_event_t *ev) {
    int i=(int)(intptr_t)lv_event_get_user_data(ev);
    if (i<6) { ink=i; erase=0; }
    else if (i<8) { width=i==6?6:18; erase=0; }
    else if (i==8) erase=1;
    else clear_paper();
    for (int j=0;j<10;j++) {
        int selected=erase ? j==8 : (j==ink || j==(width==6?6:7));
        lv_obj_set_style_border_width(tools[j],selected?4:0,0);
    }
}
static void stamp(int x,int y,int r,uint16_t c) {
    // 在圆形笔头覆盖范围写像素，裁掉超出画布的部分。
    for (int j=-r;j<r;j++) for (int i=-r;i<r;i++) {
        int px=x+i, py=y+j;
        if (px<0 || px>=W || py<0 || py>=H) continue;
        if ((2*i+1)*(2*i+1)+(2*j+1)*(2*j+1)<=4*r*r)
            pixels[py*W+px]=c;
    }
}
static void trace(lv_event_t *ev) {
    lv_indev_t *input=lv_indev_active();
    if (!input) return;
    lv_point_t pt;
    lv_indev_get_point(input,&pt);
    int x=pt.x, y=pt.y-TOP;
    if (x<0 || x>=W || y<0 || y>=H) { last_x=-1; return; }
    if (lv_event_get_code(ev)==LV_EVENT_PRESSED || last_x<0) {
        last_x=x;
        last_y=y;
    } else if (x==last_x && y==last_y) return;

    uint32_t rgb=palette[ink];
    uint16_t c=erase?0xffff:((rgb>>8)&0xf800)|((rgb>>5)&0x7e0)|((rgb>>3)&31);
    int r=erase?16:width/2;
    // 在两个触摸采样点之间补点，手指移动较快时也能画出连续线条。
    int dx=x-last_x, dy=y-last_y;
    int count=abs(dx)>abs(dy)?abs(dx):abs(dy);
    if (!count) count=1;
    for (int i=0;i<=count;i++)
        stamp(last_x+dx*i/count,last_y+dy*i/count,r,c);
    lv_area_t changed={
        .x1=(last_x<x?last_x:x)-r, .y1=TOP+(last_y<y?last_y:y)-r,
        .x2=(last_x>x?last_x:x)+r, .y2=TOP+(last_y>y?last_y:y)+r
    };
    lv_obj_invalidate_area(paper,&changed);
    last_x=x;
    last_y=y;
}
void app_main(void) {
    if (!bsp_display_start()) { puts("Display init failed"); return; }
    pixels=heap_caps_aligned_alloc(64,W*H*sizeof(*pixels),MALLOC_CAP_SPIRAM|MALLOC_CAP_8BIT);
    if (!pixels) { puts("PSRAM allocation failed"); return; }
    bsp_display_lock(0);
    lv_obj_t *screen=lv_screen_active();
    lv_obj_remove_flag(screen,LV_OBJ_FLAG_SCROLLABLE);
    lv_obj_set_style_pad_all(screen,0,0);
    lv_obj_set_style_bg_color(screen,lv_color_hex(0xE3EAF1),0);
    paper=lv_canvas_create(screen);
    lv_canvas_set_buffer(paper,pixels,W,H,LV_COLOR_FORMAT_RGB565);
    lv_obj_set_pos(paper,0,TOP);
    lv_obj_add_flag(paper,LV_OBJ_FLAG_CLICKABLE);
    lv_obj_remove_flag(paper,LV_OBJ_FLAG_SCROLLABLE);
    lv_obj_add_event_cb(paper,trace,LV_EVENT_PRESSED,NULL);
    lv_obj_add_event_cb(paper,trace,LV_EVENT_PRESSING,NULL);
    clear_paper();

    const char *names[]={"6","18","ERASE","CLEAR"};
    int left=14;
    for (int i=0;i<10;i++) {
        lv_obj_t *b=tools[i]=lv_button_create(screen);
        int size=i<6?74:(i<8?78:140);
        lv_obj_set_size(b,size,70);
        lv_obj_set_pos(b,left,15);
        left+=size+12;
        lv_obj_set_style_bg_color(b,lv_color_hex(i<6?palette[i]:0x344459),0);
        lv_obj_set_style_border_color(b,lv_color_hex(0x52DDF7),0);
        lv_obj_set_style_border_width(b,(i==0 || i==6)?4:0,0);
        lv_obj_set_style_pad_all(b,0,0);
        if (i>=6) {
            lv_obj_t *text=lv_label_create(b);
            lv_obj_set_style_text_font(text,&lv_font_montserrat_28,0);
            lv_obj_set_style_text_color(text,lv_color_white(),0);
            lv_label_set_text(text,names[i-6]);
            lv_obj_center(text);
        }
        lv_obj_add_event_cb(b,select_tool,LV_EVENT_CLICKED,(void *)(intptr_t)i);
    }
    bsp_display_unlock();
    bsp_display_backlight_on();
    puts("Sketch ready");
}
`,'  espressif/esp32_p4_function_ev_board: "5.2.4~1"\n  lvgl/lvgl: "9.3.0"'),
      test:['串口显示 Sketch ready。屏幕上方有六个色块和四个按钮，下方是白色画布。','画一条红线，抬手换蓝色画另一条，两笔之间没有多余连线。','切到 18 画粗线，ERASE 擦去一段。CLEAR 只清空画布，工具栏仍可用。'],
      fix:[['提示 PSRAM allocation failed','确认芯片版本和 PSRAM 配置。1024 × 500 的 RGB565 画布占 1,024,000 字节，还需保留显示缓冲区。'],['屏幕无背光','关闭电源后检查适配板的独立供电和 GPIO26、27。不要把排针序号 26、27 当作 GPIO 编号。'],['显示正常但无法落笔','核对配套 GT911 触控、反向排线与屏幕配置。先断开外接 I²C 设备，观察启动日志中有无触控初始化错误。']],
      extra:'把画布分成左右两半，每人选一种颜色，在一分钟内一起画完一只想象中的动物。再尝试增加一个可撤销上次笔画的缓冲区。',
      sources:[guide('p4','esp32-p4-function-ev-board'),['乐鑫 · P4 显示驱动与板级支持包','https://components.espressif.com/components/espressif/esp32_p4_function_ev_board'],['乐鑫 · 显示示例','https://github.com/espressif/esp-bsp/tree/master/examples/display'],['LVGL 9.3 · 画布','https://docs.lvgl.io/9.3/details/widgets/canvas.html'],['LVGL · 输入设备 API','https://github.com/lvgl/lvgl/blob/v9.3.0/src/indev/lv_indev.h'],price]
    }
  });
})();
