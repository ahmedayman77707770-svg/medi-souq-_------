<?php
/**
 * Plugin Name: MEDI SOUQ - السوق الطبي المصري
 * Description: إضافة ووردبريس لعرض منصة MEDI SOUQ التفاعلية عبر الكود المختصر [medi_souq].
 * Version: 2.0.0
 * Author: MEDI SOUQ
 * Text Domain: medi-souq
 */

if (!defined('ABSPATH')) {
    exit;
}

function medisouq_filter_module_script($tag, $handle, $src) {
    if ($handle === 'medi-souq-app-js') {
        return '<script type="module" crossorigin src="' . esc_url($src) . '"></script>' . "\n";
    }
    return $tag;
}
add_filter('script_loader_tag', 'medisouq_filter_module_script', 10, 3);

function medisouq_render_shortcode($atts = array()) {
    $atts = shortcode_atts(array(
        'hide_header' => 'false',
        'hide_footer' => 'false',
    ), $atts, 'medi_souq');

    $plugin_dir = plugin_dir_path(__FILE__);
    $plugin_url = plugin_dir_url(__FILE__);
    $dist_dir = $plugin_dir . 'dist/';
    $dist_url = $plugin_url . 'dist/';

    $css_files = glob($dist_dir . 'assets/*.css');
    $js_files  = glob($dist_dir . 'assets/*.js');

    if (empty($js_files)) {
        return '<p dir="rtl">يرجى تشغيل <code>npm run build:wordpress</code> أولاً لتوليد ملفات التشغيل داخل مجلد <code>dist</code>.</p>';
    }

    wp_enqueue_style(
        'medi-souq-fonts',
        'https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500;600&display=swap',
        array(),
        null
    );

    if (!empty($css_files)) {
        $css_name = basename($css_files[0]);
        wp_enqueue_style(
            'medi-souq-app-css',
            $dist_url . 'assets/' . $css_name,
            array('medi-souq-fonts'),
            '2.0.0'
        );
    }

    $js_name = basename($js_files[0]);
    wp_enqueue_script(
        'medi-souq-app-js',
        $dist_url . 'assets/' . $js_name,
        array(),
        '2.0.0',
        true
    );

    $config = array(
        'assetBaseUrl' => $dist_url,
        'mountSelector' => '#medi-souq-root',
        'hideHeader' => ($atts['hide_header'] === 'true'),
        'hideFooter' => ($atts['hide_footer'] === 'true'),
    );

    wp_add_inline_script(
        'medi-souq-app-js',
        'window.MEDI_SOUQ_CONFIG = ' . wp_json_encode($config) . ';',
        'before'
    );

    return sprintf(
        '<div id="medi-souq-root" dir="rtl" lang="ar" data-hide-header="%s" data-hide-footer="%s"></div>',
        esc_attr($atts['hide_header']),
        esc_attr($atts['hide_footer'])
    );
}
add_shortcode('medi_souq', 'medisouq_render_shortcode');
