<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_settings', function (Blueprint $table) {
            $table->id();
            $table->string('department')->unique(); // 'laboratory' or 'xray'
            $table->string('title');
            $table->string('icon');
            $table->string('status_text')->default('Now Processing');
            $table->string('footer_msg');
            $table->string('color_text');
            $table->string('color_bg');
            $table->string('color_border');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_settings');
    }
};
