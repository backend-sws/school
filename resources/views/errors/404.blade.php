@extends('errors.layout')

@section('code', '404')
@section('badge', 'Error 404 • Page Not Found')
@section('styled_code')
    4<span>0</span>4
@endsection
@section('title', 'Page Not Found')
@section('message', 'The page you are looking for may have been moved, renamed, or does not exist. Use the links below to continue browsing.')
@section('extra_action')
    <a href="{{ url('/contact') }}" class="btn btn-secondary">Contact Office</a>
@endsection
