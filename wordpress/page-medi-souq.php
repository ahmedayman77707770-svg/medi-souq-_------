<?php
/**
 * Template Name: MEDI SOUQ Marketplace
 * Description: قالب صفحة ووردبريس مخصص لتشغيل منصة MEDI SOUQ داخل أي قالب ووردبريس.
 */

if (!defined('ABSPATH')) {
    exit;
}

$theme_dir = get_stylesheet_directory();
$theme_uri = get_stylesheet_directory_uri();
$dist_dir  = $theme_dir . '/medi-souq/dist/';
$dist_uri  = $theme_uri . '/medi-souq/dist/';

$css_files = glob($dist_dir . 'assets/*.css');
$js_files  = glob($dist_dir . 'assets/*.js');

get_header();
?>

<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500;600&display=swap"
  rel="stylesheet"
/>

<?php if (!empty($css_files)) : ?>
  <link rel="stylesheet" href="<?php echo esc_url($dist_uri . 'assets/' . basename($css_files[0])); ?>" />
<?php endif; ?>

<main id="primary" class="site-main">
  <div
    id="medi-souq-root"
    dir="rtl"
    lang="ar"
    data-hide-header="true"
    data-hide-footer="true"
  ></div>
</main>

<script>
  window.MEDI_SOUQ_CONFIG = {
    assetBaseUrl: <?php echo wp_json_encode($dist_uri); ?>,
    mountSelector: '#medi-souq-root',
    hideHeader: true,
    hideFooter: true
  };
</script>

<?php if (!empty($js_files)) : ?>
  <script type="module" crossorigin src="<?php echo esc_url($dist_uri . 'assets/' . basename($js_files[0])); ?>"></script>
<?php endif; ?>

<?php
get_footer();
