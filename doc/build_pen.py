"""
Build all xiaohongshu page layouts manually (P1-P4, M1-M4, D1) into frontend.pen.

Each page is a fully laid-out frame using shadcn neutral theme variables.
No AI prompts needed — pages are visible immediately on file open.
"""

import json
from pathlib import Path

PEN_PATH = Path(r"D:\workspace\xhs\xhs_shengcheng\frontend.pen")

_id_counter = [10000]
def nid(prefix='x'):
    _id_counter[0] += 1
    return f"{prefix}{_id_counter[0]}"


def text(content, size=14, weight='normal', fill='$--foreground',
         font='Inter', line_height=None, name=None, **extra):
    obj = {
        'type': 'text',
        'id': nid('t'),
        'fontFamily': font,
        'fontSize': size,
        'fontWeight': weight,
        'fill': fill,
        'content': content,
    }
    if name:
        obj['name'] = name
    if line_height:
        obj['lineHeight'] = line_height
    obj.update(extra)
    return obj


def icon(name, size=16, fill='$--foreground', family='lucide', **extra):
    obj = {
        'type': 'icon_font',
        'id': nid('i'),
        'width': size,
        'height': size,
        'iconFontName': name,
        'iconFontFamily': family,
        'fill': fill,
    }
    obj.update(extra)
    return obj


def frame(name=None, layout=None, children=None, fill=None, padding=None,
          gap=None, width=None, height=None, corner_radius=None,
          stroke=None, justify=None, align=None, x=None, y=None, **extra):
    obj = {'type': 'frame', 'id': nid('f')}
    if name:
        obj['name'] = name
    if x is not None:
        obj['x'] = x
    if y is not None:
        obj['y'] = y
    if width is not None:
        obj['width'] = width
    if height is not None:
        obj['height'] = height
    if fill is not None:
        obj['fill'] = fill
    if corner_radius is not None:
        obj['cornerRadius'] = corner_radius
    if stroke is not None:
        obj['stroke'] = stroke
    if layout:
        obj['layout'] = layout
    if gap is not None:
        obj['gap'] = gap
    if padding is not None:
        obj['padding'] = padding
    if justify:
        obj['justifyContent'] = justify
    if align:
        obj['alignItems'] = align
    if children:
        obj['children'] = children
    obj.update(extra)
    return obj


# ============== Reusable element builders ==============

def chip(label, fg='$--foreground', bg='$--secondary', has_x=False, weight='500', size=11):
    children = [text(label, size=size, fill=fg, weight=weight)]
    if has_x:
        children.append(icon('x', size=12, fill='$--muted-foreground'))
    return frame(
        layout='horizontal', gap=6, align='center',
        padding={'left': 10, 'right': 8 if has_x else 10, 'top': 4, 'bottom': 4},
        corner_radius=12,
        fill=bg,
        children=children,
    )


def chip_source(kind):
    """Source chip with brand color."""
    presets = {
        'xhs': ('小红书', '#FF2442', '#FFE6EA'),
        '1688': ('1688', '#F97316', '#FFEDD5'),
        'topic': ('主题', '$--secondary-foreground', '$--secondary'),
    }
    label, fg, bg = presets[kind]
    return chip(label, fg=fg, bg=bg)


def chip_status(status):
    """Status chip: 草稿 grey, 已定稿 red filled."""
    if status == '草稿':
        return chip('草稿', fg='$--muted-foreground', bg='$--secondary')
    return chip('已定稿', fg='#FFFFFF', bg='#FF2442')


def btn_primary(label, icon_name=None, height=36, width=None):
    children = []
    if icon_name:
        children.append(icon(icon_name, size=14, fill='$--primary-foreground'))
    children.append(text(label, size=14, weight='500', fill='$--primary-foreground'))
    kw = dict(layout='horizontal', gap=6, align='center', justify='center',
              padding={'left': 16, 'right': 16, 'top': 8, 'bottom': 8},
              corner_radius=6, height=height, fill='$--primary',
              children=children)
    if width:
        kw['width'] = width
    return frame(**kw)


def btn_outline(label, icon_name=None, height=36, width=None):
    children = []
    if icon_name:
        children.append(icon(icon_name, size=14, fill='$--foreground'))
    children.append(text(label, size=14, weight='500'))
    kw = dict(layout='horizontal', gap=6, align='center', justify='center',
              padding={'left': 16, 'right': 16, 'top': 8, 'bottom': 8},
              corner_radius=6, height=height,
              stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
              fill='$--card',
              children=children)
    if width:
        kw['width'] = width
    return frame(**kw)


def btn_destructive(label, icon_name=None, height=36, width=None):
    children = []
    if icon_name:
        children.append(icon(icon_name, size=14, fill='$--primary-foreground'))
    children.append(text(label, size=14, weight='500', fill='$--primary-foreground'))
    kw = dict(layout='horizontal', gap=6, align='center', justify='center',
              padding={'left': 16, 'right': 16, 'top': 8, 'bottom': 8},
              corner_radius=6, height=height, fill='$--destructive',
              children=children)
    if width:
        kw['width'] = width
    return frame(**kw)


def btn_ghost(label, icon_name=None, height=32, fg='$--foreground'):
    children = []
    if icon_name:
        children.append(icon(icon_name, size=14, fill=fg))
    children.append(text(label, size=14, weight='500', fill=fg))
    return frame(
        layout='horizontal', gap=6, align='center', justify='center',
        padding={'left': 12, 'right': 12, 'top': 6, 'bottom': 6},
        corner_radius=6, height=height,
        children=children,
    )


def icon_btn(icon_name, size=32, ghost=True):
    return frame(
        width=size, height=size, corner_radius=6,
        layout='none',
        stroke=None if ghost else {'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        fill=None if ghost else '$--card',
        children=[icon(icon_name, size=16, x=(size - 16) // 2, y=(size - 16) // 2,
                       fill='$--foreground')],
    )


def status_dot(color='#16A34A'):
    return frame(width=8, height=8, corner_radius=4, fill=color)


def divider(orientation='horizontal'):
    if orientation == 'horizontal':
        return frame(width='fill_container', height=1, fill='$--border')
    return frame(width=1, height='fill_container', fill='$--border')


def field_label(label, suffix=''):
    if suffix:
        return frame(layout='horizontal', justify='space_between', width='fill_container', children=[
            text(label, size=14, weight='600'),
            text(suffix, size=12, fill='$--muted-foreground'),
        ])
    return text(label, size=14, weight='600')


def text_input(value=None, placeholder=None, height=44, width='fill_container', readonly=False):
    """Plain text input look."""
    fill = '$--secondary' if readonly else '$--card'
    children = []
    if value:
        children.append(text(value, size=14))
    elif placeholder:
        children.append(text(placeholder, size=14, fill='$--muted-foreground'))
    return frame(
        width=width, height=height,
        corner_radius=6, fill=fill,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        padding={'left': 12, 'right': 12, 'top': 12, 'bottom': 12},
        layout='horizontal', align='center',
        children=children,
    )


def select_input(value, height=44, width='fill_container'):
    return frame(
        width=width, height=height,
        corner_radius=6, fill='$--card',
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        padding={'left': 12, 'right': 12, 'top': 12, 'bottom': 12},
        layout='horizontal', justify='space_between', align='center',
        children=[
            text(value, size=14),
            icon('chevron-down', size=16, fill='$--muted-foreground'),
        ],
    )


def switch(checked=True):
    if checked:
        return frame(
            width=36, height=20, corner_radius=10,
            fill='$--primary', layout='none',
            children=[frame(x=18, y=2, width=16, height=16, corner_radius=8, fill='#FFFFFF')],
        )
    return frame(
        width=36, height=20, corner_radius=10,
        fill='$--secondary',
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        layout='none',
        children=[frame(x=2, y=2, width=16, height=16, corner_radius=8, fill='#FFFFFF')],
    )


# ============== Major composed components ==============

def build_topbar(active_nav=None):
    """Top navigation bar 56 high. active_nav: 'history' or 'settings' to highlight."""
    history_kw = dict(
        layout='horizontal', gap=6, align='center',
        padding={'left': 12, 'right': 12, 'top': 8, 'bottom': 8},
        corner_radius=6,
        children=[icon('clock-3', size=16), text('历史', size=14)],
    )
    settings_kw = dict(
        layout='horizontal', gap=6, align='center',
        padding={'left': 12, 'right': 12, 'top': 8, 'bottom': 8},
        corner_radius=6,
        children=[icon('settings', size=16), text('设置', size=14)],
    )
    if active_nav == 'history':
        history_kw['fill'] = '$--secondary'
        settings_kw['stroke'] = {'align': 'inside', 'thickness': 1, 'fill': '$--border'}
    elif active_nav == 'settings':
        history_kw['stroke'] = {'align': 'inside', 'thickness': 1, 'fill': '$--border'}
        settings_kw['fill'] = '$--secondary'
    else:
        history_kw['stroke'] = {'align': 'inside', 'thickness': 1, 'fill': '$--border'}
        settings_kw['stroke'] = {'align': 'inside', 'thickness': 1, 'fill': '$--border'}

    return frame(
        name='TopBar',
        width='fill_container', height=56,
        fill='$--card',
        padding={'left': 24, 'right': 24, 'top': 0, 'bottom': 0},
        layout='horizontal', align='center', justify='space_between',
        stroke={'align': 'inside', 'thickness': {'bottom': 1}, 'fill': '$--border'},
        children=[
            frame(layout='horizontal', gap=12, align='center', children=[
                frame(
                    width=28, height=28, fill='#FF2442', corner_radius=6,
                    layout='none',
                    children=[text('R', size=16, weight='bold', fill='#FFFFFF', x=10, y=4)],
                ),
                text('小红书笔记助手', size=14, weight='600'),
            ]),
            frame(layout='horizontal', gap=8, align='center', children=[
                # health pill
                frame(
                    layout='horizontal', gap=6, align='center',
                    padding={'left': 12, 'right': 12, 'top': 6, 'bottom': 6},
                    corner_radius=6, fill='$--secondary',
                    children=[status_dot('#16A34A'), text('系统正常', size=12)],
                ),
                frame(**history_kw),
                frame(**settings_kw),
            ]),
        ],
    )


def build_breadcrumb(items, current_index=-1):
    """Build breadcrumb trail. items: list of strings; current_index: which is the current page (no link styling)."""
    children = []
    for i, item in enumerate(items):
        if i > 0:
            children.append(text('/', size=14, fill='$--muted-foreground'))
        is_current = (i == len(items) - 1) if current_index < 0 else (i == current_index)
        if is_current:
            children.append(text(item, size=14, weight='500'))
        else:
            children.append(text(item, size=14, fill='$--muted-foreground'))
    return frame(layout='horizontal', gap=8, align='center', children=children)


def build_chip_tag(label, has_x=True):
    """Tag chip used in editor (with x to remove)."""
    return chip(label, fg='$--secondary-foreground', bg='$--secondary',
                has_x=has_x, size=12, weight='normal')


def build_image_cell(index, is_cover=False, is_ai=False, w=120, h=120):
    badge_children = [text(str(index), size=11, weight='500', fill='#FFFFFF')]
    if is_cover:
        badge_children = [
            icon('star', size=10, fill='#FFFFFF'),
            text(str(index), size=11, weight='500', fill='#FFFFFF'),
        ]
    overlay = []
    if is_ai:
        overlay.append(frame(
            x=w - 56, y=h - 22,
            padding={'left': 6, 'right': 6, 'top': 2, 'bottom': 2},
            corner_radius=4,
            fill='rgba(0,0,0,0.6)',
            children=[text('AI 配图', size=10, fill='#FFFFFF')],
        ))
    return frame(
        width=w, height=h,
        fill='#E5E5E5',
        corner_radius=8, layout='none',
        children=[
            frame(
                x=8, y=8,
                padding={'left': 6, 'right': 6, 'top': 2, 'bottom': 2},
                corner_radius=4,
                fill='#F59E0B' if is_cover else 'rgba(0,0,0,0.6)',
                layout='horizontal', gap=4, align='center',
                children=badge_children,
            ),
            icon('image', size=24, fill='#A3A3A3', x=(w - 24) // 2, y=(h - 24) // 2),
        ] + overlay,
    )


def build_editor_card(action_variant='workbench'):
    """The main editor card (title/body/tags/images + actions).
    action_variant: 'workbench' shows 重新生成 + 自动保存 + 保存草稿 + 定稿
                    'detail'    shows 重新生成 + 返回工作台 + 保存草稿 + 定稿
    """
    if action_variant == 'detail':
        action_row = frame(
            layout='horizontal', justify='space_between', align='center',
            width='fill_container',
            padding={'top': 8, 'bottom': 0, 'left': 0, 'right': 0},
            children=[
                btn_outline('重新生成', icon_name='refresh-cw'),
                frame(layout='horizontal', gap=12, align='center', children=[
                    btn_ghost('返回工作台', fg='$--muted-foreground'),
                    btn_outline('保存草稿', icon_name='save'),
                    btn_primary('定稿', icon_name='check'),
                ]),
            ],
        )
    else:
        action_row = frame(
            layout='horizontal', justify='space_between', align='center',
            width='fill_container',
            padding={'top': 8, 'bottom': 0, 'left': 0, 'right': 0},
            children=[
                btn_outline('重新生成', icon_name='refresh-cw'),
                text('已自动保存', size=12, fill='$--muted-foreground'),
                frame(layout='horizontal', gap=8, children=[
                    btn_outline('保存草稿', icon_name='save'),
                    btn_primary('定稿', icon_name='check'),
                ]),
            ],
        )

    return frame(
        name='EditorCard',
        width='fill_container',
        fill='$--card', corner_radius=12, padding=24,
        layout='vertical', gap=20,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        children=[
            # Title
            frame(layout='vertical', gap=8, width='fill_container', children=[
                field_label('标题', '22 / 30'),
                frame(
                    width='fill_container', height=44,
                    corner_radius=6, fill='$--card',
                    stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
                    padding={'left': 12, 'right': 12, 'top': 10, 'bottom': 10},
                    layout='horizontal', align='center',
                    children=[text('夏日防晒攻略|油皮亲妈的5支爱用', size=16, weight='500')],
                ),
            ]),
            # Body
            frame(layout='vertical', gap=8, width='fill_container', children=[
                field_label('正文', '共 4 段 · 312 字'),
                frame(
                    width='fill_container', height=180,
                    corner_radius=6, fill='$--card',
                    stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
                    padding=12,
                    layout='vertical', gap=10,
                    children=[
                        text('姐妹们这个夏天我终于踩遍了所有雷,把幸存的5支真心好用的防晒掏心窝分享给大家~',
                             size=14, line_height=1.6),
                        text('1. 安耐晒小金瓶  双防黑科技,户外党闭眼入',
                             size=14, line_height=1.6, fill='$--muted-foreground'),
                        text('2. 高丝防晒喷雾  补涂神器,香气治愈',
                             size=14, line_height=1.6, fill='$--muted-foreground'),
                        text('| (光标占位)', size=14, fill='$--primary'),
                    ],
                ),
            ]),
            # Tags
            frame(layout='vertical', gap=8, width='fill_container', children=[
                field_label('标签', '5 / 10'),
                frame(layout='horizontal', gap=8, width='fill_container', children=[
                    build_chip_tag('夏日防晒'), build_chip_tag('防晒霜测评'),
                    build_chip_tag('油皮护肤'), build_chip_tag('安耐晒'),
                    build_chip_tag('小红书种草'),
                ]),
            ]),
            # Image grid
            frame(layout='vertical', gap=8, width='fill_container', children=[
                field_label('图集', '共 6 张,拖拽调整顺序,星标为封面'),
                frame(layout='horizontal', gap=12, width='fill_container', children=[
                    build_image_cell(1, is_cover=True),
                    build_image_cell(2),
                    build_image_cell(3),
                    build_image_cell(4),
                    build_image_cell(5),
                    build_image_cell(6, is_ai=True),
                ]),
            ]),
            # Actions
            action_row,
        ],
    )


def build_phone_preview():
    return frame(
        name='PhonePreview',
        layout='vertical', gap=16,
        width='fill_container', align='center',
        children=[
            frame(layout='horizontal', justify='space_between', width='fill_container', align='center', children=[
                text('实时预览', size=14, weight='600'),
                frame(
                    layout='horizontal',
                    fill='$--secondary', corner_radius=6,
                    padding=2, gap=2,
                    children=[
                        frame(
                            padding={'left': 12, 'right': 12, 'top': 4, 'bottom': 4},
                            corner_radius=4, fill='$--card',
                            children=[text('手机', size=12, weight='500')],
                        ),
                        frame(
                            padding={'left': 12, 'right': 12, 'top': 4, 'bottom': 4},
                            corner_radius=4,
                            children=[text('桌面', size=12, fill='$--muted-foreground')],
                        ),
                    ],
                ),
            ]),
            # Phone shell
            frame(
                width=360,
                fill='#1A1A1A', corner_radius=24, padding=8,
                layout='vertical', gap=0,
                children=[
                    frame(layout='horizontal', justify='center', width='fill_container',
                          padding={'top': 4, 'bottom': 4, 'left': 0, 'right': 0},
                          children=[frame(width=80, height=20, corner_radius=10, fill='#000000')]),
                    frame(
                        width='fill_container',
                        fill='#FFFFFF', corner_radius=16,
                        layout='vertical', gap=0,
                        children=[
                            frame(
                                width='fill_container', height=440,
                                fill='#F5E1C0',
                                corner_radius={'topLeft': 16, 'topRight': 16, 'bottomLeft': 0, 'bottomRight': 0},
                                layout='none',
                                children=[
                                    icon('image', size=48, fill='#D4A574', x=156, y=196),
                                    text('封面图(3:4)', size=14, fill='#A77B45', x=130, y=250),
                                    frame(
                                        x=140, y=420,
                                        layout='horizontal', gap=6,
                                        children=[
                                            frame(width=6, height=6, corner_radius=3, fill='#FFFFFF'),
                                            frame(width=6, height=6, corner_radius=3, fill='#FFFFFF80'),
                                            frame(width=6, height=6, corner_radius=3, fill='#FFFFFF80'),
                                            frame(width=6, height=6, corner_radius=3, fill='#FFFFFF80'),
                                            frame(width=6, height=6, corner_radius=3, fill='#FFFFFF80'),
                                            frame(width=6, height=6, corner_radius=3, fill='#FFFFFF80'),
                                        ],
                                    ),
                                ],
                            ),
                            frame(
                                layout='horizontal', gap=12, align='center',
                                width='fill_container',
                                padding={'left': 16, 'right': 16, 'top': 12, 'bottom': 8},
                                children=[
                                    frame(width=32, height=32, corner_radius=16, fill='#E5E5E5'),
                                    frame(layout='vertical', gap=2, children=[
                                        text('小红书笔记助手', size=14, weight='500'),
                                        text('刚刚', size=11, fill='#A3A3A3'),
                                    ]),
                                ],
                            ),
                            frame(width='fill_container',
                                  padding={'left': 16, 'right': 16, 'top': 4, 'bottom': 8},
                                  children=[
                                      text('夏日防晒攻略|油皮亲妈的5支爱用',
                                           size=18, weight='bold', line_height=1.4),
                                  ]),
                            frame(width='fill_container',
                                  padding={'left': 16, 'right': 16, 'top': 0, 'bottom': 12},
                                  layout='vertical', gap=8,
                                  children=[
                                      text('姐妹们这个夏天我终于踩遍了所有雷,把幸存的5支真心好用的防晒掏心窝分享给大家~',
                                           size=14, fill='#333333', line_height=1.6),
                                      text('1. 安耐晒小金瓶  双防黑科技,户外党闭眼入',
                                           size=14, fill='#333333', line_height=1.6),
                                      text('2. 高丝防晒喷雾  补涂神器,香气治愈',
                                           size=14, fill='#333333', line_height=1.6),
                                  ]),
                            frame(
                                layout='horizontal', gap=8,
                                width='fill_container',
                                padding={'left': 16, 'right': 16, 'top': 0, 'bottom': 12},
                                children=[
                                    text('#夏日防晒', size=13, fill='#FF2442'),
                                    text('#防晒霜测评', size=13, fill='#FF2442'),
                                    text('#油皮护肤', size=13, fill='#FF2442'),
                                ],
                            ),
                            frame(
                                layout='horizontal', justify='space_between',
                                width='fill_container',
                                padding={'left': 16, 'right': 16, 'top': 12, 'bottom': 12},
                                stroke={'align': 'inside', 'thickness': {'top': 1}, 'fill': '#F0F0F0'},
                                children=[
                                    frame(layout='horizontal', gap=20, children=[
                                        frame(layout='horizontal', gap=4, align='center', children=[
                                            icon('heart', size=20, fill='#737373'),
                                            text('0', size=12, fill='#737373'),
                                        ]),
                                        frame(layout='horizontal', gap=4, align='center', children=[
                                            icon('message-circle', size=20, fill='#737373'),
                                            text('0', size=12, fill='#737373'),
                                        ]),
                                        frame(layout='horizontal', gap=4, align='center', children=[
                                            icon('star', size=20, fill='#737373'),
                                            text('0', size=12, fill='#737373'),
                                        ]),
                                    ]),
                                    text('仅供预览', size=11, fill='#A3A3A3'),
                                ],
                            ),
                        ],
                    ),
                ],
            ),
            # Actions
            frame(layout='horizontal', gap=12, width='fill_container', children=[
                frame(
                    width='fill_container', height=40,
                    fill='$--primary', corner_radius=6,
                    layout='horizontal', justify='center', align='center', gap=8,
                    children=[
                        icon('copy', size=16, fill='$--primary-foreground'),
                        text('复制全文', size=14, weight='500', fill='$--primary-foreground'),
                    ],
                ),
                frame(
                    width='fill_container', height=40,
                    corner_radius=6,
                    stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
                    layout='horizontal', justify='center', align='center', gap=8,
                    children=[
                        icon('download', size=16),
                        text('打包下载 ZIP', size=14, weight='500'),
                    ],
                ),
            ]),
        ],
    )


# ============== P1: Workbench ==============

def build_p1_workbench():
    topbar = build_topbar()

    input_card = frame(
        name='InputCard',
        width='fill_container',
        fill='$--card', corner_radius=12, padding=24,
        layout='vertical', gap=16,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        children=[
            frame(layout='horizontal', justify='space_between', align='center', width='fill_container', children=[
                text('输入主题或参考链接', size=20, weight='600'),
                icon('help-circle', size=20, fill='$--muted-foreground'),
            ]),
            frame(
                width='fill_container', height=56,
                fill='$--card', corner_radius=6,
                stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
                padding={'left': 16, 'right': 16, 'top': 16, 'bottom': 16},
                layout='horizontal', align='center',
                children=[text('粘贴链接或输入主题…', size=14, fill='$--muted-foreground')],
            ),
            frame(layout='horizontal', justify='space_between', align='center', width='fill_container', children=[
                frame(layout='horizontal', gap=8, align='center', children=[
                    chip_source('xhs'),
                    text('已识别为小红书笔记链接', size=12, fill='$--muted-foreground'),
                ]),
                frame(layout='horizontal', gap=12, align='center', children=[
                    text('38 / 500', size=12, fill='$--muted-foreground'),
                    btn_primary('生成', icon_name='sparkles'),
                ]),
            ]),
        ],
    )

    progress_card = frame(
        name='ProgressCard',
        width='fill_container',
        fill='$--card', corner_radius=12, padding=24,
        layout='vertical', gap=16,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        children=[
            # Progress bar
            frame(width='fill_container', height=4, corner_radius=2, fill='$--secondary',
                  layout='none',
                  children=[frame(x=0, y=0, width=420, height=4, corner_radius=2, fill='$--primary')]),
            # 4 stages
            frame(layout='horizontal', justify='space_between', width='fill_container', children=[
                frame(layout='horizontal', gap=8, align='center', children=[
                    frame(width=16, height=16, corner_radius=8, fill='#16A34A', layout='none',
                          children=[icon('check', size=12, fill='#FFFFFF', x=2, y=2)]),
                    text('识别', size=12),
                ]),
                frame(layout='horizontal', gap=8, align='center', children=[
                    frame(width=16, height=16, corner_radius=8, fill='#16A34A', layout='none',
                          children=[icon('check', size=12, fill='#FFFFFF', x=2, y=2)]),
                    text('抽取', size=12),
                ]),
                frame(layout='horizontal', gap=8, align='center', children=[
                    frame(width=16, height=16, corner_radius=8, fill='$--primary', layout='none',
                          children=[icon('loader-2', size=12, fill='$--primary-foreground', x=2, y=2)]),
                    text('生成', size=12, weight='500'),
                ]),
                frame(layout='horizontal', gap=8, align='center', children=[
                    frame(width=16, height=16, corner_radius=8, fill='$--secondary',
                          stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'}),
                    text('完成', size=12, fill='$--muted-foreground'),
                ]),
            ]),
            text('正在生成笔记…(已输出 152 字)', size=12, fill='$--muted-foreground'),
            frame(
                width='fill_container',
                fill='#FAFAFA', corner_radius=6, padding=12,
                layout='vertical', gap=4,
                children=[
                    text('{"title":"夏日防晒攻略|油皮亲妈的5支爱用…', size=12, fill='$--muted-foreground', font='Menlo'),
                    text('"body":"姐妹们这个夏天我终于踩遍了所有雷…', size=12, fill='$--muted-foreground', font='Menlo'),
                    text('▍', size=12, fill='$--primary', font='Menlo'),
                ],
            ),
        ],
    )

    main_area = frame(
        name='Main',
        width='fill_container',
        layout='horizontal', gap=24, padding=24, align='start',
        children=[
            frame(width='fill_container', layout='vertical', gap=20,
                  children=[input_card, progress_card, build_editor_card('workbench')]),
            frame(width=420, layout='vertical', gap=16,
                  children=[build_phone_preview()]),
        ],
    )

    return [topbar, main_area]


# ============== P4: Settings ==============

def build_p4_settings():
    topbar = build_topbar(active_nav='settings')

    sub_bar = frame(
        name='SubBar',
        width='fill_container', height=64,
        fill='$--card',
        padding={'left': 24, 'right': 24, 'top': 0, 'bottom': 0},
        layout='horizontal', align='center', justify='space_between',
        stroke={'align': 'inside', 'thickness': {'bottom': 1}, 'fill': '$--border'},
        children=[
            build_breadcrumb(['首页', '设置'], current_index=1),
            text('系统设置', size=24, weight='bold'),
            frame(width=200),
        ],
    )

    # Sidebar nav (240 wide)
    def nav_item(label, icon_name, active=False):
        if active:
            return frame(
                width='fill_container', height=36,
                corner_radius=6, fill='$--secondary',
                padding={'left': 12, 'right': 12, 'top': 8, 'bottom': 8},
                layout='horizontal', gap=12, align='center',
                stroke={'align': 'inside', 'thickness': {'left': 3}, 'fill': '$--primary'},
                children=[
                    icon(icon_name, size=16, fill='$--primary'),
                    text(label, size=14, weight='600', fill='$--primary'),
                ],
            )
        return frame(
            width='fill_container', height=36,
            corner_radius=6,
            padding={'left': 12, 'right': 12, 'top': 8, 'bottom': 8},
            layout='horizontal', gap=12, align='center',
            children=[
                icon(icon_name, size=16, fill='$--muted-foreground'),
                text(label, size=14, fill='$--foreground'),
            ],
        )

    sidebar = frame(
        name='SidebarNav',
        width=240,
        fill='$--card', corner_radius=12, padding=12,
        layout='vertical', gap=4,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        children=[
            nav_item('LLM 配置', 'cpu', active=True),
            nav_item('AI 配图', 'image', active=False),
            nav_item('数据存储', 'database', active=False),
            nav_item('系统健康', 'activity', active=False),
            nav_item('关于', 'info', active=False),
        ],
    )

    # Card 1: LLM
    llm_card = frame(
        name='LLMCard',
        width='fill_container',
        fill='$--card', corner_radius=12, padding=24,
        layout='vertical', gap=16,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        children=[
            frame(layout='vertical', gap=4, width='fill_container', children=[
                text('LLM 配置', size=20, weight='600'),
                text('用于生成笔记的语言模型,支持 OpenAI 兼容协议',
                     size=12, fill='$--muted-foreground'),
            ]),
            # 厂商
            frame(layout='vertical', gap=8, width='fill_container', children=[
                text('厂商', size=14, weight='500'),
                select_input('DeepSeek'),
            ]),
            # Base URL
            frame(layout='vertical', gap=8, width='fill_container', children=[
                text('Base URL', size=14, weight='500'),
                text_input(value='https://api.deepseek.com/v1'),
            ]),
            # 模型
            frame(layout='vertical', gap=8, width='fill_container', children=[
                text('模型', size=14, weight='500'),
                text_input(value='deepseek-chat'),
            ]),
            # API Key + 测试
            frame(layout='vertical', gap=8, width='fill_container', children=[
                text('API Key', size=14, weight='500'),
                frame(layout='horizontal', gap=12, width='fill_container', children=[
                    frame(
                        width='fill_container', height=44,
                        corner_radius=6, fill='$--card',
                        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
                        padding={'left': 12, 'right': 12, 'top': 12, 'bottom': 12},
                        layout='horizontal', justify='space_between', align='center',
                        children=[
                            text('sk-***...***', size=14, font='Menlo'),
                            icon('eye', size=16, fill='$--muted-foreground'),
                        ],
                    ),
                    btn_outline('测试连通', icon_name='zap', height=44),
                ]),
                frame(layout='horizontal', gap=6, align='center', children=[
                    icon('check-circle', size=14, fill='#16A34A'),
                    text('连通正常 · 1.2s', size=12, fill='#16A34A'),
                ]),
            ]),
            divider('horizontal'),
            # Save button
            frame(layout='horizontal', justify='end', width='fill_container', children=[
                btn_primary('保存', icon_name='save'),
            ]),
        ],
    )

    # Card 2: AI 配图
    def ai_switch_row(label, checked):
        return frame(
            layout='horizontal', justify='space_between', align='center',
            width='fill_container',
            padding={'top': 12, 'bottom': 12, 'left': 0, 'right': 0},
            children=[
                text(label, size=14),
                switch(checked),
            ],
        )

    ai_card = frame(
        name='AICard',
        width='fill_container',
        fill='$--card', corner_radius=12, padding=24,
        layout='vertical', gap=16,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        children=[
            text('AI 文生图设置', size=20, weight='600'),
            # Slider
            frame(layout='vertical', gap=12, width='fill_container', children=[
                frame(layout='horizontal', justify='space_between', width='fill_container', children=[
                    text('每篇笔记配图数量', size=14),
                    text('3', size=14, weight='600'),
                ]),
                frame(width='fill_container', height=24, layout='none', children=[
                    frame(x=0, y=11, width=420, height=2, corner_radius=1, fill='$--secondary'),
                    frame(x=0, y=11, width=160, height=2, corner_radius=1, fill='$--primary'),
                    frame(x=152, y=4, width=16, height=16, corner_radius=8, fill='$--primary',
                          stroke={'align': 'inside', 'thickness': 2, 'fill': '#FFFFFF'}),
                ]),
                frame(layout='horizontal', justify='space_between', width='fill_container', children=[
                    text('1', size=11, fill='$--muted-foreground'),
                    text('6', size=11, fill='$--muted-foreground'),
                ]),
            ]),
            divider('horizontal'),
            ai_switch_row('主题模式默认开启 AI 配图', True),
            divider('horizontal'),
            ai_switch_row('改写 / 商品模式默认开启 AI 配图', False),
            divider('horizontal'),
            ai_switch_row('跳过 AI 配图全局开关', False),
            text('需要 Chrome 已登录 doubao.com,且 OpenCLI 已注册豆包适配器',
                 size=11, fill='$--muted-foreground'),
        ],
    )

    # Card 3: 数据
    data_card = frame(
        name='DataCard',
        width='fill_container',
        fill='$--card', corner_radius=12, padding=24,
        layout='vertical', gap=16,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        children=[
            text('数据', size=20, weight='600'),
            # 数据目录
            frame(layout='vertical', gap=8, width='fill_container', children=[
                text('数据目录', size=14, weight='500'),
                frame(layout='horizontal', gap=12, width='fill_container', children=[
                    text_input(value='./data', readonly=True),
                    btn_outline('打开', icon_name='folder-open', height=44),
                ]),
            ]),
            # 图片目录
            frame(layout='vertical', gap=8, width='fill_container', children=[
                text('图片目录', size=14, weight='500'),
                text_input(value='./data/images', readonly=True),
            ]),
            text('当前共 42 篇笔记,占用 128 MB', size=11, fill='$--muted-foreground'),
            divider('horizontal'),
            frame(layout='horizontal', gap=12, justify='space_between', width='fill_container', children=[
                btn_destructive('清空所有历史', icon_name='trash-2'),
                btn_outline('导出全部数据为 ZIP', icon_name='archive'),
            ]),
        ],
    )

    # Card 4: 系统健康
    def health_row(name, ok, status_text):
        dot_color = '#16A34A' if ok else '#DC2626'
        status_color = '#16A34A' if ok else '#DC2626'
        return frame(
            layout='horizontal', justify='space_between', align='center',
            width='fill_container', height=56,
            children=[
                frame(layout='horizontal', gap=12, align='center', children=[
                    status_dot(dot_color),
                    text(name, size=14, weight='500'),
                    text(status_text, size=14, fill=status_color),
                ]),
                btn_ghost('重新检查', icon_name='rotate-cw', fg='$--muted-foreground'),
            ],
        )

    health_card = frame(
        name='HealthCard',
        width='fill_container',
        fill='$--card', corner_radius=12, padding=24,
        layout='vertical', gap=8,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        children=[
            frame(layout='horizontal', justify='space_between', align='center', width='fill_container', children=[
                text('系统健康', size=20, weight='600'),
                btn_ghost('刷新', icon_name='refresh-cw', fg='$--muted-foreground'),
            ]),
            health_row('OpenCLI', True, '已安装 v1.2.3'),
            divider('horizontal'),
            health_row('Browser Bridge', True, '已连接(profile=default)'),
            divider('horizontal'),
            health_row('LLM', True, 'deepseek · deepseek-chat 可达 · 1.2s'),
            divider('horizontal'),
            frame(
                layout='horizontal', justify='space_between', align='center',
                width='fill_container', height=44,
                children=[
                    text('平台登录态自检', size=14),
                    icon('chevron-down', size=16, fill='$--muted-foreground'),
                ],
            ),
        ],
    )

    # Card 5: 关于
    about_card = frame(
        name='AboutCard',
        width='fill_container',
        fill='$--card', corner_radius=12, padding=24,
        layout='vertical', gap=12,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        children=[
            frame(layout='horizontal', justify='space_between', align='center', width='fill_container', children=[
                text('小红书笔记智能生成助手', size=16, weight='600'),
                chip('v0.1.0 · MVP', fg='$--muted-foreground', bg='$--secondary'),
            ]),
            divider('horizontal'),
            frame(layout='horizontal', justify='space_between', align='center', width='fill_container', children=[
                text('用户协议 / 隐私声明', size=14),
                icon('external-link', size=14, fill='$--muted-foreground'),
            ]),
            frame(layout='horizontal', justify='space_between', align='center', width='fill_container', children=[
                text('GitHub 仓库', size=14),
                icon('external-link', size=14, fill='$--muted-foreground'),
            ]),
            text('© 2026', size=11, fill='$--muted-foreground'),
        ],
    )

    main_area = frame(
        name='Main',
        width='fill_container',
        layout='horizontal', gap=24, padding=24, align='start',
        children=[
            sidebar,
            frame(width='fill_container', layout='vertical', gap=24,
                  children=[llm_card, ai_card, data_card, health_card, about_card]),
        ],
    )

    return [topbar, sub_bar, main_area]


# ============== P2: History ==============

def build_p2_history():
    topbar = build_topbar(active_nav='history')

    sub_bar = frame(
        name='SubBar',
        width='fill_container', height=64,
        fill='$--card',
        padding={'left': 24, 'right': 24, 'top': 0, 'bottom': 0},
        layout='horizontal', align='center', justify='space_between',
        stroke={'align': 'inside', 'thickness': {'bottom': 1}, 'fill': '$--border'},
        children=[
            frame(layout='horizontal', gap=12, align='center', children=[
                build_breadcrumb(['首页', '历史'], current_index=1),
            ]),
            frame(layout='horizontal', gap=12, align='center', children=[
                text('历史笔记', size=20, weight='bold'),
                text('共 42 篇', size=12, fill='$--muted-foreground'),
            ]),
            frame(width=200),
        ],
    )

    # Filter toolbar
    def select_chip(label, value):
        return frame(
            layout='horizontal', gap=6, align='center',
            padding={'left': 12, 'right': 12, 'top': 8, 'bottom': 8},
            corner_radius=6, fill='$--card',
            stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
            height=36,
            children=[
                text(f'{label}:', size=12, fill='$--muted-foreground'),
                text(value, size=14),
                icon('chevron-down', size=14, fill='$--muted-foreground'),
            ],
        )

    view_toggle = frame(
        layout='horizontal',
        fill='$--secondary', corner_radius=6, padding=2, gap=2, height=36,
        children=[
            frame(
                padding={'left': 8, 'right': 8, 'top': 4, 'bottom': 4},
                corner_radius=4, fill='$--card',
                layout='horizontal', gap=4, align='center',
                children=[icon('layout-grid', size=14), text('卡片', size=12, weight='500')],
            ),
            frame(
                padding={'left': 8, 'right': 8, 'top': 4, 'bottom': 4},
                corner_radius=4,
                layout='horizontal', gap=4, align='center',
                children=[icon('list', size=14, fill='$--muted-foreground'),
                          text('列表', size=12, fill='$--muted-foreground')],
            ),
        ],
    )

    filter_bar = frame(
        name='FilterBar',
        width='fill_container', height=72,
        padding={'left': 24, 'right': 24, 'top': 0, 'bottom': 0},
        layout='horizontal', align='center', justify='space_between',
        children=[
            frame(layout='horizontal', gap=12, align='center', children=[
                select_chip('来源', '全部'),
                select_chip('状态', '全部'),
                view_toggle,
            ]),
            icon_btn('refresh-cw', size=36, ghost=False),
        ],
    )

    # Card grid - 9 cards
    def history_card(title, source, time_text, status, hover=False):
        # Image placeholder (warm)
        colors = {'xhs': '#F5E1C0', '1688': '#FFE4D6', 'topic': '#E5E5E5'}
        img_color = colors.get(source, '#E5E5E5')
        card_extra = {}
        if hover:
            card_extra['effect'] = {
                'type': 'shadow', 'shadowType': 'outer',
                'color': '#0000001a', 'offset': {'x': 0, 'y': 4}, 'blur': 12,
            }

        children = [
            # Image area 3:2
            frame(
                width='fill_container', height=176,
                fill=img_color,
                corner_radius={'topLeft': 12, 'topRight': 12, 'bottomLeft': 0, 'bottomRight': 0},
                layout='none',
                children=[
                    icon('image', size=32, fill='#A88B6A', x=180, y=72),
                ],
            ),
            # Bottom content
            frame(
                width='fill_container',
                padding=12,
                layout='vertical', gap=6,
                children=[
                    frame(layout='horizontal', justify='space_between', align='center', width='fill_container', children=[
                        chip_source(source),
                        chip_status(status),
                    ]),
                    text(title, size=14, weight='600', line_height=1.4),
                    text(time_text, size=11, fill='$--muted-foreground'),
                ],
            ),
        ]

        # Hover popup menu
        if hover:
            children.append(frame(
                x=270, y=12, width=140,
                fill='$--card',
                corner_radius=8, padding=4,
                stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
                effect={'type': 'shadow', 'shadowType': 'outer',
                        'color': '#0000001a', 'offset': {'x': 0, 'y': 4}, 'blur': 12},
                layout='vertical', gap=2,
                children=[
                    frame(padding={'left': 10, 'right': 10, 'top': 6, 'bottom': 6},
                          corner_radius=4,
                          layout='horizontal', gap=8, align='center',
                          children=[icon('edit', size=14), text('继续编辑', size=13)]),
                    frame(padding={'left': 10, 'right': 10, 'top': 6, 'bottom': 6},
                          corner_radius=4,
                          layout='horizontal', gap=8, align='center',
                          children=[icon('copy', size=14), text('复制', size=13)]),
                    frame(padding={'left': 10, 'right': 10, 'top': 6, 'bottom': 6},
                          corner_radius=4,
                          layout='horizontal', gap=8, align='center',
                          children=[icon('download', size=14), text('打包下载', size=13)]),
                    divider('horizontal'),
                    frame(padding={'left': 10, 'right': 10, 'top': 6, 'bottom': 6},
                          corner_radius=4,
                          layout='horizontal', gap=8, align='center',
                          children=[icon('trash-2', size=14, fill='$--destructive'),
                                    text('删除', size=13, fill='$--destructive')]),
                ],
            ))

        kw = dict(
            width='fill_container',
            fill='$--card',
            corner_radius=12,
            stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
            layout='vertical', gap=0,
            children=children,
        )
        kw.update(card_extra)
        return frame(**kw)

    cards = [
        history_card('夏日防晒攻略|油皮亲妈的5支爱用', 'xhs', '2026-05-09 14:32', '草稿'),
        history_card('原木风厨房收纳神器|9.9 块包邮的好物', '1688', '2026-05-09 11:08', '已定稿'),
        history_card('30 天减脂餐|无痛掉秤的 5 个早餐', 'topic', '2026-05-08 22:14', '草稿', hover=True),
        history_card('夏日通勤穿搭|一周不重样的 5 套 OOTD', 'xhs', '2026-05-08 16:50', '已定稿'),
        history_card('租房改造|3000 块翻新出租屋的全过程', 'topic', '2026-05-08 09:21', '草稿'),
        history_card('日式陶瓷餐具|工厂直发的同款种草', '1688', '2026-05-07 21:00', '已定稿'),
        history_card('敏感肌平价护肤|开架也能养出好皮肤', 'xhs', '2026-05-07 17:48', '草稿'),
        history_card('一人食电饭煲|学生党宿舍神器测评', 'topic', '2026-05-07 12:33', '草稿'),
        history_card('真丝睡衣|价格只要专柜 1/3 的代工厂', '1688', '2026-05-06 23:11', '已定稿'),
    ]

    # 3-column grid using rows of 3
    def grid_row(items):
        return frame(
            layout='horizontal', gap=24, width='fill_container',
            children=items,
        )

    grid = frame(
        name='Grid',
        width='fill_container',
        padding=24,
        layout='vertical', gap=24,
        children=[
            grid_row(cards[0:3]),
            grid_row(cards[3:6]),
            grid_row(cards[6:9]),
        ],
    )

    # Pagination bar
    def page_btn(label, active=False, ellipsis=False):
        if ellipsis:
            return frame(
                width=36, height=36, layout='none',
                children=[text(label, size=13, fill='$--muted-foreground', x=8, y=10)],
            )
        if active:
            return frame(
                width=36, height=36,
                fill='$--primary', corner_radius=6,
                layout='none',
                children=[text(label, size=13, weight='500', fill='$--primary-foreground', x=14, y=10)],
            )
        return frame(
            width=36, height=36,
            corner_radius=6, fill='$--card',
            stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
            layout='none',
            children=[text(label, size=13, x=14, y=10)],
        )

    pagination = frame(
        name='Pagination',
        width='fill_container', height=72,
        padding={'left': 24, 'right': 24, 'top': 0, 'bottom': 0},
        layout='horizontal', align='center', justify='space_between',
        stroke={'align': 'inside', 'thickness': {'top': 1}, 'fill': '$--border'},
        children=[
            text('共 42 条', size=12, fill='$--muted-foreground'),
            frame(layout='horizontal', gap=4, align='center', children=[
                icon_btn('chevron-left', size=36, ghost=False),
                page_btn('1', active=True),
                page_btn('2'),
                page_btn('3'),
                page_btn('…', ellipsis=True),
                page_btn('6'),
                icon_btn('chevron-right', size=36, ghost=False),
            ]),
            frame(
                layout='horizontal', gap=8, align='center',
                children=[
                    text('每页', size=12, fill='$--muted-foreground'),
                    select_input('20', height=36, width=80),
                    text('条', size=12, fill='$--muted-foreground'),
                ],
            ),
        ],
    )

    return [topbar, sub_bar, filter_bar, grid, pagination]


# ============== P3: Detail ==============

def build_p3_detail():
    topbar = build_topbar()

    sub_bar = frame(
        name='SubBar',
        width='fill_container', height=64,
        fill='$--card',
        padding={'left': 24, 'right': 24, 'top': 0, 'bottom': 0},
        layout='horizontal', align='center', justify='space_between',
        stroke={'align': 'inside', 'thickness': {'bottom': 1}, 'fill': '$--border'},
        children=[
            frame(layout='horizontal', gap=12, align='center', children=[
                btn_ghost('返回历史', icon_name='arrow-left', fg='$--muted-foreground'),
                build_breadcrumb(['历史', '夏日防晒攻略|油皮亲妈的5支爱用'], current_index=1),
            ]),
            frame(layout='horizontal', gap=12, align='center', children=[
                chip_status('草稿'),
                chip_source('xhs'),
                text('创建于 2026-05-09 14:32 · 更新于 2026-05-09 15:10',
                     size=11, fill='$--muted-foreground'),
            ]),
        ],
    )

    main_area = frame(
        name='Main',
        width='fill_container',
        layout='horizontal', gap=24, padding=24, align='start',
        children=[
            frame(width='fill_container', layout='vertical', gap=20,
                  children=[build_editor_card('detail')]),
            frame(width=420, layout='vertical', gap=16,
                  children=[build_phone_preview()]),
        ],
    )

    return [topbar, sub_bar, main_area]


# ============== M1: Health Check Modal ==============

def build_m1_healthcheck():
    """Modal sits over a backdrop. We render the backdrop frame + centered modal card."""
    # Health row builder
    def hc_row(name, ok, status_text, action_label, expanded=None):
        dot_color = '#16A34A' if ok else '#DC2626'
        status_color = '#16A34A' if ok else '#DC2626'
        children = [
            frame(
                layout='horizontal', justify='space_between', align='center',
                width='fill_container',
                children=[
                    frame(layout='horizontal', gap=12, align='center', children=[
                        status_dot(dot_color),
                        text(name, size=14, weight='500'),
                        text(status_text, size=14, fill=status_color),
                    ]),
                    btn_outline(action_label, height=32) if action_label else frame(),
                ],
            ),
        ]
        if expanded:
            children.append(expanded)
        return frame(
            width='fill_container',
            fill='$--secondary', corner_radius=8, padding=16,
            layout='vertical', gap=12,
            children=children,
        )

    # Expanded panel for OpenCLI
    cli_expanded = frame(
        width='fill_container',
        fill='$--card', corner_radius=6, padding=12,
        layout='vertical', gap=8,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        children=[
            frame(layout='horizontal', justify='space_between', align='center', width='fill_container', children=[
                text('npm i -g @jackwener/opencli', size=13, font='Menlo'),
                btn_ghost('复制', icon_name='copy'),
            ]),
            text('请在终端执行后回到这里点 [刷新检查]',
                 size=11, fill='$--muted-foreground'),
        ],
    )

    modal_card = frame(
        name='ModalCard',
        x=50, y=60,
        width=600,
        fill='$--card', corner_radius=12,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        effect={'type': 'shadow', 'shadowType': 'outer',
                'color': '#00000033', 'offset': {'x': 0, 'y': 8}, 'blur': 24},
        layout='vertical', gap=0,
        children=[
            # Header
            frame(
                width='fill_container',
                padding={'left': 24, 'right': 24, 'top': 24, 'bottom': 16},
                layout='horizontal', justify='space_between', align='center',
                children=[
                    frame(layout='horizontal', gap=12, align='center', children=[
                        frame(width=40, height=40, corner_radius=8, fill='$--secondary',
                              layout='none',
                              children=[icon('shield-check', size=24, fill='$--primary', x=8, y=8)]),
                        text('欢迎使用,先做一次环境自检', size=18, weight='600'),
                    ]),
                    icon_btn('x', size=32),
                ],
            ),
            divider('horizontal'),
            # Body
            frame(
                width='fill_container',
                padding={'left': 24, 'right': 24, 'top': 16, 'bottom': 24},
                layout='vertical', gap=12,
                children=[
                    hc_row('OpenCLI', False, '未检测到', '查看安装方法', expanded=cli_expanded),
                    hc_row('Chrome 扩展', False, '未连接', '打开扩展页'),
                    hc_row('LLM', True, 'deepseek 可达', None),
                ],
            ),
            divider('horizontal'),
            # Footer
            frame(
                width='fill_container',
                padding=20,
                layout='horizontal', justify='end', gap=12,
                children=[
                    btn_outline('稍后再说'),
                    btn_primary('去解决'),
                ],
            ),
        ],
    )

    backdrop = frame(
        name='Backdrop',
        width='fill_container', height='fill_container',
        fill='rgba(0,0,0,0.5)',
        layout='none',
        children=[modal_card],
    )

    return [backdrop]


# ============== M2: Delete Modal ==============

def build_m2_delete():
    modal_card = frame(
        name='ModalCard',
        x=60, y=80,
        width=480,
        fill='$--card', corner_radius=12,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        effect={'type': 'shadow', 'shadowType': 'outer',
                'color': '#00000033', 'offset': {'x': 0, 'y': 8}, 'blur': 24},
        layout='vertical', gap=0,
        children=[
            # Header
            frame(
                width='fill_container',
                padding={'left': 24, 'right': 24, 'top': 24, 'bottom': 12},
                layout='horizontal', justify='space_between', align='center',
                children=[
                    frame(layout='horizontal', gap=12, align='center', children=[
                        frame(width=40, height=40, corner_radius=8, fill='#FEE2E2',
                              layout='none',
                              children=[icon('alert-triangle', size=24, fill='#DC2626', x=8, y=8)]),
                        text('删除这篇笔记?', size=18, weight='600'),
                    ]),
                    icon_btn('x', size=32),
                ],
            ),
            # Body
            frame(
                width='fill_container',
                padding={'left': 24, 'right': 24, 'top': 0, 'bottom': 16},
                layout='vertical',
                children=[
                    text('将永久删除笔记《夏日防晒攻略|油皮亲妈的5支爱用》及其所有图片,此操作无法撤销。',
                         size=14, line_height=1.6, fill='$--muted-foreground'),
                ],
            ),
            divider('horizontal'),
            # Footer
            frame(
                width='fill_container',
                padding=20,
                layout='horizontal', justify='end', gap=12,
                children=[
                    btn_outline('取消'),
                    btn_destructive('删除', icon_name='trash-2'),
                ],
            ),
        ],
    )

    backdrop = frame(
        name='Backdrop',
        width='fill_container', height='fill_container',
        fill='rgba(0,0,0,0.5)',
        layout='none',
        children=[modal_card],
    )
    return [backdrop]


# ============== M3: Rewrite Modal ==============

def build_m3_rewrite():
    modal_card = frame(
        name='ModalCard',
        x=50, y=40,
        width=600,
        fill='$--card', corner_radius=12,
        stroke={'align': 'inside', 'thickness': 1, 'fill': '$--border'},
        effect={'type': 'shadow', 'shadowType': 'outer',
                'color': '#00000033', 'offset': {'x': 0, 'y': 8}, 'blur': 24},
        layout='vertical', gap=0,
        children=[
            # Header
            frame(
                width='fill_container',
                padding={'left': 24, 'right': 24, 'top': 20, 'bottom': 16},
                layout='horizontal', justify='space_between', align='center',
                children=[
                    frame(layout='horizontal', gap=12, align='center', children=[
                        icon('wand-2', size=20, fill='$--primary'),
                        text('重写选中段落', size=18, weight='600'),
                    ]),
                    icon_btn('x', size=32),
                ],
            ),
            divider('horizontal'),
            # Body
            frame(
                width='fill_container',
                padding=24,
                layout='vertical', gap=16,
                children=[
                    # Original paragraph
                    frame(layout='vertical', gap=8, width='fill_container', children=[
                        text('原段落', size=14, weight='600'),
                        frame(
                            width='fill_container',
                            fill='$--secondary', corner_radius=6, padding=12,
                            layout='vertical',
                            children=[
                                text('1. 安耐晒小金瓶 物理化学双防,户外通勤都不怕踩雷,我夏天人手一支必囤,这支真的是闭眼买!',
                                     size=13, font='Menlo', line_height=1.6, fill='$--foreground'),
                            ],
                        ),
                    ]),
                    # Prompt input
                    frame(layout='vertical', gap=8, width='fill_container', children=[
                        text('提示词(可选)', size=14, weight='600'),
                        text_input(placeholder='比如:更口语化、加入 emoji、缩短到 2 句', height=44),
                    ]),
                    # Hint
                    frame(layout='horizontal', gap=6, align='center', children=[
                        icon('info', size=12, fill='$--muted-foreground'),
                        text('系统会保持上下文风格,只替换选中段落',
                             size=11, fill='$--muted-foreground'),
                    ]),
                ],
            ),
            divider('horizontal'),
            # Footer
            frame(
                width='fill_container',
                padding=20,
                layout='horizontal', justify='end', gap=12,
                children=[
                    btn_outline('取消'),
                    btn_primary('重写', icon_name='wand-2'),
                ],
            ),
        ],
    )

    backdrop = frame(
        name='Backdrop',
        width='fill_container', height='fill_container',
        fill='rgba(0,0,0,0.5)',
        layout='none',
        children=[modal_card],
    )
    return [backdrop]


# ============== M4: Lightbox ==============

def build_m4_lightbox():
    backdrop = frame(
        name='Backdrop',
        width='fill_container', height='fill_container',
        fill='rgba(0,0,0,0.85)',
        layout='none',
        children=[
            # Top right buttons
            frame(
                x=1180, y=24,
                layout='horizontal', gap=8,
                children=[
                    frame(
                        width=40, height=40, corner_radius=8,
                        fill='rgba(255,255,255,0.1)',
                        layout='none',
                        children=[icon('download', size=20, fill='#FFFFFF', x=10, y=10)],
                    ),
                    frame(
                        width=40, height=40, corner_radius=8,
                        fill='rgba(255,255,255,0.1)',
                        layout='none',
                        children=[icon('x', size=20, fill='#FFFFFF', x=10, y=10)],
                    ),
                ],
            ),
            # Center image
            frame(
                x=240, y=80,
                width=800, height=600,
                fill='#3D3D3D', corner_radius=8,
                layout='none',
                children=[
                    icon('image', size=64, fill='#737373', x=368, y=268),
                    text('原图查看', size=16, fill='#A3A3A3', x=348, y=348),
                ],
            ),
            # Bottom navigation
            frame(
                x=540, y=720,
                layout='horizontal', gap=20, align='center',
                children=[
                    frame(
                        width=40, height=40, corner_radius=20,
                        fill='rgba(255,255,255,0.1)',
                        layout='none',
                        children=[icon('chevron-left', size=20, fill='#FFFFFF', x=10, y=10)],
                    ),
                    frame(
                        padding={'left': 16, 'right': 16, 'top': 8, 'bottom': 8},
                        corner_radius=16,
                        fill='rgba(255,255,255,0.1)',
                        layout='none',
                        children=[text('3 / 6', size=14, fill='#FFFFFF', x=16, y=8)],
                    ),
                    frame(
                        width=40, height=40, corner_radius=20,
                        fill='rgba(255,255,255,0.1)',
                        layout='none',
                        children=[icon('chevron-right', size=20, fill='#FFFFFF', x=10, y=10)],
                    ),
                ],
            ),
        ],
    )
    return [backdrop]


# ============== D1: History Drawer ==============

def build_d1_drawer():
    def drawer_item(title, source, time_text):
        return frame(
            width='fill_container', height=80,
            padding=16,
            layout='horizontal', gap=12, align='center',
            stroke={'align': 'inside', 'thickness': {'bottom': 1}, 'fill': '$--border'},
            children=[
                # Thumbnail
                frame(width=56, height=56, corner_radius=8, fill='#F5E1C0',
                      layout='none',
                      children=[icon('image', size=20, fill='#A88B6A', x=18, y=18)]),
                # Middle
                frame(layout='vertical', gap=4, width='fill_container', children=[
                    text(title, size=14, weight='500', line_height=1.4),
                    frame(layout='horizontal', gap=8, align='center', children=[
                        chip_source(source),
                        text(time_text, size=11, fill='$--muted-foreground'),
                    ]),
                ]),
                # Right actions
                frame(layout='horizontal', gap=4, children=[
                    icon_btn('edit', size=28),
                    icon_btn('trash-2', size=28),
                ]),
            ],
        )

    drawer = frame(
        name='Drawer',
        width='fill_container', height='fill_container',
        fill='$--card',
        stroke={'align': 'inside', 'thickness': {'left': 1}, 'fill': '$--border'},
        effect={'type': 'shadow', 'shadowType': 'outer',
                'color': '#00000020', 'offset': {'x': -4, 'y': 0}, 'blur': 24},
        layout='vertical', gap=0,
        children=[
            # Header
            frame(
                width='fill_container', height=56,
                padding={'left': 16, 'right': 16, 'top': 0, 'bottom': 0},
                layout='horizontal', justify='space_between', align='center',
                stroke={'align': 'inside', 'thickness': {'bottom': 1}, 'fill': '$--border'},
                children=[
                    text('历史笔记', size=16, weight='600'),
                    icon_btn('x', size=32),
                ],
            ),
            # Subheader
            frame(
                width='fill_container',
                padding={'left': 16, 'right': 16, 'top': 12, 'bottom': 12},
                layout='horizontal', justify='space_between', align='center',
                stroke={'align': 'inside', 'thickness': {'bottom': 1}, 'fill': '$--border'},
                children=[
                    text('共 42 篇', size=12, fill='$--muted-foreground'),
                    btn_ghost('查看完整列表', icon_name='external-link', fg='$--primary'),
                ],
            ),
            # List items
            frame(
                width='fill_container',
                layout='vertical', gap=0,
                children=[
                    drawer_item('夏日防晒攻略|油皮亲妈的5支爱用', 'xhs', '14:32'),
                    drawer_item('原木风厨房收纳神器|9.9 块包邮的好物', '1688', '11:08'),
                    drawer_item('30 天减脂餐|无痛掉秤的 5 个早餐', 'topic', '昨天 22:14'),
                    drawer_item('夏日通勤穿搭|一周不重样的 5 套 OOTD', 'xhs', '昨天 16:50'),
                    drawer_item('租房改造|3000 块翻新出租屋的全过程', 'topic', '昨天 09:21'),
                ],
            ),
        ],
    )
    return [drawer]


# ============== Page wrapper ==============

def build_page_frame(name, x, y, width=1440, content=None, height='fit_content(900)', fill='$--background'):
    f = {
        'type': 'frame',
        'id': nid('p'),
        'x': x,
        'y': y,
        'name': name,
        'theme': {'Mode': 'Light'},
        'clip': True,
        'width': width,
        'height': height,
        'fill': fill,
        'layout': 'vertical',
    }
    if content:
        f['children'] = content
    return f


# ============== Main: write everything ==============

def main():
    pen = json.loads(PEN_PATH.read_text(encoding='utf-8'))

    # Filter out previously-added xhs items so we can rebuild cleanly
    keep = []
    for item in pen['children']:
        name = item.get('name', '')
        if name and (name.startswith('xhs-') or name.startswith('xhs_')):
            continue
        # Filter prompt elements that mention xhs
        if item.get('type') == 'prompt':
            content = item.get('content', '')
            if 'xhs-' in content or 'xiaohongshu' in content.lower() or '小红书' in content:
                continue
        keep.append(item)
    pen['children'] = keep

    NEW_X = 4700  # main pages column
    MODAL_X = 6400  # modals/drawer column

    new_items = []

    # P1 Workbench at y=-10
    p1_y = -10
    new_items.append(build_page_frame('xhs-workbench', NEW_X, p1_y, 1440,
                                      content=build_p1_workbench(),
                                      height='fit_content(1080)'))

    # P4 Settings
    p4_y = p1_y + 1180
    new_items.append(build_page_frame('xhs-settings', NEW_X, p4_y, 1440,
                                      content=build_p4_settings(),
                                      height='fit_content(1400)'))

    # P2 History
    p2_y = p4_y + 1500
    new_items.append(build_page_frame('xhs-history', NEW_X, p2_y, 1440,
                                      content=build_p2_history(),
                                      height='fit_content(1080)'))

    # P3 Detail
    p3_y = p2_y + 1180
    new_items.append(build_page_frame('xhs-detail', NEW_X, p3_y, 1440,
                                      content=build_p3_detail(),
                                      height='fit_content(900)'))

    # M1 HealthCheck Modal
    m1_y = -10
    new_items.append(build_page_frame('xhs-modal-healthcheck', MODAL_X, m1_y, 700,
                                      content=build_m1_healthcheck(),
                                      height=600))

    # M2 Delete Modal
    m2_y = m1_y + 700
    new_items.append(build_page_frame('xhs-modal-delete', MODAL_X, m2_y, 600,
                                      content=build_m2_delete(),
                                      height=320))

    # M3 Rewrite Modal
    m3_y = m2_y + 420
    new_items.append(build_page_frame('xhs-modal-rewrite', MODAL_X, m3_y, 700,
                                      content=build_m3_rewrite(),
                                      height=540))

    # M4 Lightbox
    m4_y = m3_y + 640
    new_items.append(build_page_frame('xhs-modal-lightbox', MODAL_X, m4_y, 1280,
                                      content=build_m4_lightbox(),
                                      height=800))

    # D1 Drawer
    d1_y = m4_y + 900
    new_items.append(build_page_frame('xhs-drawer-history', MODAL_X, d1_y, 420,
                                      content=build_d1_drawer(),
                                      height=720))

    pen['children'].extend(new_items)

    PEN_PATH.write_text(json.dumps(pen, ensure_ascii=False, indent=2), encoding='utf-8')

    print(f"Total children now: {len(pen['children'])}")
    print(f"New xhs pages added: {len(new_items)}")
    for item in new_items:
        print(f"  {item['name']:25} at ({item['x']},{item['y']}) size ({item['width']},{item['height']})")


if __name__ == '__main__':
    main()
