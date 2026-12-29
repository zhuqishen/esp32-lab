// API credentials are created by the learner in Device Builder.
(() => {
const base='https://esphome.io/'
PROJECTS.fridge={
 board:'c3',title:'冰箱门忘关提醒器',level:'进阶',time:'60 分钟',stack:'ESPHome · Home Assistant · 门磁',
 summary:'关门就安静，开门超过 30 秒会响两声。用 Home Assistant 看门的开合记录，即使家里的 Wi-Fi 断了，本地提示仍然工作。',
 bom:[
  [...PROJECTS.c3.bom[0]],
  ['两线无源门磁 + 配套磁铁',1,4,12,'要求磁铁靠近时两线导通，分开时断开。先用万用表通断档确认，不买带电压输出的报警主机配件。'],
  ['无源压电片',1,2,7,'选带线、小尺寸、可用 3.3 V 方波驱动的压电陶瓷片，不用低阻扬声器或电磁蜂鸣器。'],
  ['1 kΩ 直插电阻',1,0.1,1,'棕黑红金，串在压电片信号线上。'],
  ['面包板、杜邦线与可移双面胶',1,7,18,'买母对公跳线和接线端子。先桌面验证，最终用绝缘小盒固定，避免裸线。'],
  ['Micro-B 数据线',1,5,15,'烧录后改用普通成品 USB 5 V 电源。'],
  ['成品 USB 5 V 电源适配器',1,10,25,'额定 1 A 或以上，有闲置手机充电器可勾选已有。'],
  ['运行 Home Assistant 的主机',1,0,0,'假设已有 Home Assistant OS，或使用已有电脑上的 ESPHome 命令行只做本地提醒。新购主机的费用另计。']
 ],
 wires:[
  ['GPIO6 · J3-9','门磁一根线','程序启用内部上拉。开门时磁铁离开，开路读高。'],
  ['GND · J3-7','门磁另一根线','磁铁靠近时触点闭合，信号被拉低。门磁无需另接电源。'],
  ['GPIO7 · J3-8','1 kΩ 电阻一端','用硬件 PWM 驱动无源压电片。'],
  ['电阻另一端','压电片正端','标红或标有 + 的导线，保持引线短。'],
  ['GND · J3-12','压电片负端','接开发板地。带线压电片可通过端子转接。'],
  ['Micro-B','电脑 USB 或成品 USB 电源','只接一路。不得拆冰箱、改动冰箱线路或把开发板放进冷藏室。']
 ],
 steps:[
  ['确认磁吸方向','只在冰箱外侧模拟。把两线无源门磁接到万用表，磁铁靠近时应导通，分开时断开。把传感器固定在不动的一侧，磁铁随门移动。先不贴胶，断电接好表中的线。'],
  ['创建本地节点','在 Home Assistant OS 中打开设置里的应用商店，安装并打开 ESPHome Device Builder，创建名为 fridge-bell 的 ESP32-C3 节点。按向导填写 2.4 GHz Wi-Fi。保留向导生成的 API 加密密钥，先别安装固件。'],
  ['填写私有配置','在 Device Builder 的 Secrets 编辑器中增加下方 secrets.example.yaml 的三个键。已有同名 Wi-Fi 项时只保留一份。fridge_api_key 用向导生成的 API 加密密钥，保留引号。用 fridge-bell.yaml 替换节点编辑器内容并保存，点击 Validate 校验。请勿公开自己的 secrets.yaml。'],
  ['也可以只用电脑','没有 Home Assistant 时，按文末 ESPHome 命令行安装指南配置环境。把 secrets.example.yaml 改名为 secrets.yaml，填好 Wi-Fi。用 python -c "import secrets,base64; print(base64.b64encode(secrets.token_bytes(32)).decode())" 在本机生成单独密钥，填到 fridge_api_key。在同目录执行 esphome config fridge-bell.yaml，再用 esphome run fridge-bell.yaml，选择串口。可跳过下一步和接入面板。'],
  ['首次烧录','用数据线连接电脑与开发板。Device Builder 中点击 Install，选择连接本电脑的 USB 方式，用 Chrome 或 Edge 授权正确串口。若网页无法访问串口，选择手动下载出厂镜像，按官方网页安装器的步骤烧录。不要选 OTA 增量镜像。'],
  ['桌面计时','复位后等系统启动。靠近磁铁模拟关门，然后移开并计时。约 30 秒响两声，其后每 10 秒再响。把磁铁移回，立刻停止提示。程序每次检测到关门都会清零。'],
  ['接入面板并安装','Home Assistant 的设置 → 设备与服务中选发现的 ESPHome 节点，填同一 API 密钥。未发现时手动添加 ESPHome，输入日志中的局域网 IP，使用默认端口 6053。把 Fridge door 实体加到仪表盘看历史。最后在干燥的箱体外固定，避开门封、积水、散热和铰链，确认能关严。']
 ],
 files:[{name:'fridge-bell.yaml',code:`esphome:
  name: fridge-bell

esp32:
  variant: esp32c3
  framework:
    type: esp-idf

logger:

wifi:
  ssid: !secret wifi_ssid
  password: !secret wifi_password
  reboot_timeout: 0s

api:
  encryption:
    key: !secret fridge_api_key
  reboot_timeout: 0s

output:
  - platform: ledc
    pin: GPIO7
    id: piezo
    frequency: 2000 Hz

rtttl:
  output: piezo
  gain: 35%

binary_sensor:
  - platform: gpio
    id: door_open
    name: "Fridge door"
    device_class: door
    pin:
      number: GPIO6
      mode:
        input: true
        pullup: true
    filters:
      - delayed_on: 60ms
      - delayed_off: 60ms
    trigger_on_initial_state: true
    on_press:
      - script.execute: watch_door
    on_release:
      - script.stop: watch_door
      - rtttl.stop

script:
  - id: watch_door
    mode: restart
    then:
      - delay: 30s
      - while:
          condition:
            binary_sensor.is_on: door_open
          then:
            - rtttl.play: 'door:d=8,o=6,b=140:c,p,g'
            - delay: 10s`},
  {name:'secrets.example.yaml',code:`# 复制到自己的 secrets.yaml，替换三个值
wifi_ssid: "your-network"
wifi_password: "your-wifi-password"
fridge_api_key: "replace-with-your-own-base64-key"`}],
 test:['磁铁贴近时显示已关闭。分开 10 秒再合上，随后 30 秒内都不应误响。','分开 30 秒后听到两声，继续开门 10 秒再响。关门时停响，重新打开重新计时。','暂时让开发板离开联网状态，门磁与压电片仍可独立工作。恢复联网后面板能显示当前状态。'],
 fix:[['开关状态相反','确认门磁在磁铁靠近时导通。若确认为相反型号，在 pin 下与 number 同级增加 inverted: true，重新验证并烧录。'],['一直显示开门','短接 GPIO6 与 GND 验证输入是否变为关门。若正常，检查磁铁间距、方向和接线端子。'],['能看状态却不响','先等满 30 秒。检查 GPIO7 与 1 kΩ 电阻，确认买到无源压电片。不要省略电阻或改接低阻扬声器。'],['校验时提示密钥错误','使用节点向导生成的 API 加密密钥，不能粘贴 Wi-Fi 密码或保留示例占位值。']],
 extra:'想监控冷柜或零食柜，可以把 30s 改为 60s。也可以在 Home Assistant 新建自动化，触发器选择门状态保持打开 2 分钟，动作选择向自己的手机发送提醒，手机需已接入 Home Assistant。',
 sources:[['ESPHome Device Builder 入门',base+'guides/getting_started_hassio/'],['ESPHome 命令行安装',base+'guides/installing_esphome/'],['GPIO 输入',base+'components/binary_sensor/gpio/'],['RTTTL 提示音',base+'components/rtttl/'],['本地 API 与加密',base+'components/api/'],['Home Assistant 集成','https://www.home-assistant.io/integrations/esphome/']]
}
})()
